import type { NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";

/** True when the request carries the shared CHAT_WEBHOOK_SECRET in its x-webhook-secret header. */
export function isAuthorizedWebhook(request: NextRequest): boolean {
  const expected = process.env.CHAT_WEBHOOK_SECRET;
  const received = request.headers.get("x-webhook-secret");
  if (!expected || !received) return false;

  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
