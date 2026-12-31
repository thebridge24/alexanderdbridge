import type { VerificationTier } from "@/lib/utils/verification";

export const WISH_CHANNEL = "new-year-wishes";
export const WISH_EVENT = "wish";
export const WISH_MAX_LENGTH = 120;
export const GUEST_NAME = "A believer";
/** How many wishes can be scrolled back through. */
export const WISH_HISTORY = 100;

export interface Wish {
  id: string;
  name: string;
  avatarUrl: string | null;
  tier: VerificationTier | null;
  body: string;
}

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|ng|io|co|me|ly|xyz)\b)/i;
const PHONE = /(\d[\s-]?){7,}/;
// A basic list only. Wishes can also be hidden by hand in Supabase.
const BLOCKED = /\b(fuck\w*|shit\w*|bitch\w*|asshole|bastard|cunt|dick|pussy|porn\w*|nigg\w+|whore|slut)\b/i;

/** Returns the tidied wish, or why it cannot be posted. */
export function checkWish(input: unknown): { body: string } | { error: string } {
  const body = typeof input === "string" ? input.replace(/\s+/g, " ").trim() : "";
  if (!body) return { error: "Write a wish first" };
  if (body.length > WISH_MAX_LENGTH) return { error: `Keep it under ${WISH_MAX_LENGTH} characters` };
  if (LINK.test(body) || PHONE.test(body)) return { error: "Links and phone numbers are not allowed" };
  if (BLOCKED.test(body)) return { error: "Please keep it kind" };
  return { body };
}

/** Adds a wish once, keeping only the newest few. */
export function addWish(list: Wish[], wish: Wish, limit = WISH_HISTORY): Wish[] {
  if (list.some((item) => item.id === wish.id)) return list;
  return [...list, wish].slice(-limit);
}
