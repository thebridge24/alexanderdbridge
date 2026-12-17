import type { SupabaseClient } from "@supabase/supabase-js";
import { VERIFICATION_TIERS } from "@/lib/utils/verification";

export type SubscriptionHistoryStatus =
  | "paid"
  | "active"
  | "pending"
  | "failed"
  | "cancelled"
  | "expired"
  | "complimentary";

export interface SubscriptionHistoryItem {
  id: string;
  planType: string;
  planLabel: string;
  billingCycle: "monthly" | "yearly";
  amount: number;
  status: SubscriptionHistoryStatus;
  statusLabel: string;
  reference: string;
  channel: string;
  date: string;
  isComplimentary?: boolean;
}

export interface UserSubscriptionSummary {
  id?: string;
  planType: string;
  planLabel: string;
  billingCycle: "monthly" | "yearly";
  status: string;
  isSubscribed: boolean;
  isComplimentary: boolean;
  tier: string | null;
  amount: number;
  firstSubscribedAt: string | null;
  currentPeriodStart: string | null;
  expiresAt: string | null;
  paymentMethod: string | null;
  paystackReference: string | null;
}

function capitalizePlan(plan: string | null | undefined): string {
  const clean = (plan || "supporter").trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

/** Returns the earliest valid ISO timestamp from a list of candidates. */
export function earliestIsoDate(dates: Array<string | null | undefined>): string | null {
  let earliestMs: number | null = null;
  let earliestIso: string | null = null;

  for (const raw of dates) {
    if (!raw) continue;
    const ms = new Date(raw).getTime();
    if (Number.isNaN(ms)) continue;
    if (earliestMs === null || ms < earliestMs) {
      earliestMs = ms;
      earliestIso = new Date(ms).toISOString();
    }
  }
  return earliestIso;
}

function mapTransactionStatus(rawStatus: string): {
  status: SubscriptionHistoryStatus;
  statusLabel: string;
} {
  switch (rawStatus) {
    case "success":
      return { status: "paid", statusLabel: "PAID" };
    case "pending":
      return { status: "pending", statusLabel: "PENDING" };
    case "cancelled":
    case "canceled":
      return { status: "cancelled", statusLabel: "CANCELLED" };
    case "failed":
      return { status: "failed", statusLabel: "FAILED" };
    default:
      return { status: "pending", statusLabel: rawStatus.toUpperCase() };
  }
}

function mapSubscriptionStatus(
  rawStatus: string,
  isComplimentary: boolean,
  expiresAt?: string | null,
): { status: SubscriptionHistoryStatus; statusLabel: string } {
  if (rawStatus === "active") {
    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      return { status: "expired", statusLabel: "EXPIRED" };
    }
    return isComplimentary
      ? { status: "complimentary", statusLabel: "COMPLIMENTARY" }
      : { status: "active", statusLabel: "ACTIVE" };
  }
  if (rawStatus === "pending_review") return { status: "pending", statusLabel: "PENDING" };
  if (rawStatus === "canceled" || rawStatus === "cancelled") {
    return { status: "cancelled", statusLabel: "CANCELLED" };
  }
  return { status: "expired", statusLabel: "EXPIRED" };
}

/**
 * Loads a user's current subscription summary and complete payment/subscription history,
 * computing `firstSubscribedAt` from the earliest recorded subscription or successful payment.
 */
export async function fetchUserSubscriptionHistory(
  supabase: SupabaseClient,
  opts: { userId?: string | null; email?: string | null },
): Promise<{ summary: UserSubscriptionSummary | null; history: SubscriptionHistoryItem[] }> {
  const userId = opts.userId?.trim() || null;
  const email = opts.email?.trim().toLowerCase() || null;

  if (!userId && !email) {
    return { summary: null, history: [] };
  }

  type UserSubscriptionRow = {
    id: string;
    user_id: string;
    user_email?: string | null;
    plan_type?: string | null;
    billing_cycle?: string | null;
    status?: string | null;
    amount?: number | null;
    is_complimentary?: boolean | null;
    payment_method?: string | null;
    paystack_reference?: string | null;
    paystack_channel?: string | null;
    started_at?: string | null;
    expires_at?: string | null;
    created_at?: string | null;
  };

  let sub: UserSubscriptionRow | null = null;
  if (userId) {
    const { data } = await supabase
      .from("user_subscriptions")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    sub = data;
  }
  if (!sub && email) {
    const { data } = await supabase
      .from("user_subscriptions")
      .select("*")
      .ilike("user_email", email)
      .maybeSingle();
    sub = data;
  }

  let txQuery = supabase
    .from("support_payment_transactions")
    .select(
      "id, user_id, user_email, plan_type, billing_cycle, amount, paystack_reference, paystack_channel, status, paid_at, created_at",
    )
    .order("created_at", { ascending: false });

  if (userId && email) {
    txQuery = txQuery.or(`user_id.eq.${userId},user_email.ilike.${email}`);
  } else if (userId) {
    txQuery = txQuery.eq("user_id", userId);
  } else if (email) {
    txQuery = txQuery.ilike("user_email", email);
  }

  const { data: txRows } = await txQuery;
  const transactions = txRows || [];

  const firstSubscribedAt = earliestIsoDate([
    sub?.started_at,
    sub?.created_at,
    ...transactions
      .filter((t) => t.status === "success")
      .map((t) => t.paid_at || t.created_at),
  ]);

  const history: SubscriptionHistoryItem[] = transactions.map((tx) => {
    const mapped = mapTransactionStatus(String(tx.status || "pending"));
    return {
      id: String(tx.id),
      planType: String(tx.plan_type || "supporter"),
      planLabel: capitalizePlan(tx.plan_type),
      billingCycle: tx.billing_cycle === "yearly" ? "yearly" : "monthly",
      amount: Number(tx.amount) || 0,
      status: mapped.status,
      statusLabel: mapped.statusLabel,
      reference: String(tx.paystack_reference || tx.id),
      channel: String(tx.paystack_channel || "Paystack"),
      date: String(tx.paid_at || tx.created_at),
      isComplimentary: false,
    };
  });

  // Include the subscription row itself if it has no matching payment transaction
  // (e.g. complimentary grants, manual bank/cash entries, or legacy subscriptions).
  if (sub) {
    const hasMatchingTx =
      Boolean(sub.paystack_reference) &&
      history.some((h) => h.reference === sub.paystack_reference);

    if (!hasMatchingTx) {
      const complimentary = Boolean(sub.is_complimentary);
      const mapped = mapSubscriptionStatus(
        String(sub.status || "active"),
        complimentary,
        sub.expires_at,
      );
      history.push({
        id: String(sub.id),
        planType: String(sub.plan_type || "supporter"),
        planLabel: capitalizePlan(sub.plan_type),
        billingCycle: sub.billing_cycle === "yearly" ? "yearly" : "monthly",
        amount: Number(sub.amount) || 0,
        status: mapped.status,
        statusLabel: mapped.statusLabel,
        reference: String(sub.paystack_reference || sub.id),
        channel: complimentary
          ? "Complimentary"
          : String(sub.payment_method || sub.paystack_channel || "Direct"),
        date: String(sub.started_at || sub.created_at),
        isComplimentary: complimentary,
      });
    }
  }

  history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  let summary: UserSubscriptionSummary | null = null;
  if (sub) {
    const isExpired = Boolean(sub.expires_at && new Date(sub.expires_at).getTime() <= Date.now());
    const isSubscribed = sub.status === "active" && !isExpired;
    const plan = String(sub.plan_type || "supporter");
    const tier = plan in VERIFICATION_TIERS ? plan : null;

    summary = {
      id: sub.id,
      planType: plan,
      planLabel: capitalizePlan(plan),
      billingCycle: sub.billing_cycle === "yearly" ? "yearly" : "monthly",
      status: isSubscribed ? "active" : isExpired ? "expired" : String(sub.status),
      isSubscribed,
      isComplimentary: Boolean(sub.is_complimentary),
      tier,
      amount: Number(sub.amount) || 0,
      firstSubscribedAt,
      currentPeriodStart: sub.started_at || sub.created_at || null,
      expiresAt: sub.expires_at || null,
      paymentMethod: sub.is_complimentary
        ? "Complimentary"
        : sub.payment_method || (sub.paystack_reference ? "Paystack" : "Direct"),
      paystackReference: sub.paystack_reference || null,
    };
  }

  return { summary, history };
}
