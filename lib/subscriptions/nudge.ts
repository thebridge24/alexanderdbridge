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

/** Both groups are reminded occasionally, never daily. */
export const MIN_GAP_MS = 3 * DAY_MS;

/** After someone taps Later, Not now or the close button, leave them alone for this long. */
export const SNOOZE_MS = 5 * DAY_MS;

/**
 * Whether to show the nudge now.
 * - Active members never see it.
 * - Someone who dismissed it stays unbothered for SNOOZE_MS.
 * - Everyone else: at most once every few days, and only on a random share of visits.
 *   Expired members are reminded a little more often than non-members.
 */
export function shouldShowNudge(input: {
  state: SubscriptionState;
  lastShownAt: number | null;
  /** When they last tapped Later / Not now / close, if ever */
  dismissedAt?: number | null;
  now: number;
  random: number;
  chance?: number;
}): boolean {
  if (input.state === "active") return false;
  if (input.dismissedAt != null && input.now - input.dismissedAt < SNOOZE_MS) return false;
  if (input.lastShownAt !== null && input.now - input.lastShownAt < MIN_GAP_MS) return false;
  const defaultChance = input.state === "expired" ? 0.5 : 0.35;
  return input.random < (input.chance ?? defaultChance);
}
