/**
 * Pure rules for the subscription nudge. No browser or database access here,
 * so they can be unit-tested.
 */

export type SubscriptionState = "active" | "expired" | "none";

const PAID_PLANS = ["reader", "supporter", "sponsor", "partner", "patron", "visionary"];

export interface SubscriptionRow {
  plan_type?: string | null;
  status?: string | null;
  expires_at?: string | null;
}

/** Works out the state from a user_subscriptions row (or none). */
export function classifySubscription(row: SubscriptionRow | null, now: number = Date.now()): SubscriptionState {
  if (!row) return "none";
  const expired = !!row.expires_at && new Date(row.expires_at).getTime() <= now;
  const paid = PAID_PLANS.includes(String(row.plan_type));
  if (row.status === "active" && paid && !expired) return "active";
  // A paid plan that ran out (or was marked expired) is "expired"; anything else is a non-member
  if (paid && (row.status === "expired" || expired)) return "expired";
  return "none";
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Whether to show the nudge now.
 * - Active members never see it.
 * - Non-members: at most once a day, and only on a random share of visits.
 * - Expired members: at most once a day, always (the renew reminder is not optional).
 */
export function shouldShowNudge(input: {
  state: SubscriptionState;
  lastShownAt: number | null;
  now: number;
  random: number;
  chance?: number;
}): boolean {
  if (input.state === "active") return false;
  if (input.lastShownAt !== null && input.now - input.lastShownAt < DAY_MS) return false;
  if (input.state === "expired") return true;
  return input.random < (input.chance ?? 0.35);
}
