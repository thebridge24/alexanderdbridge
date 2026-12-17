import test from "node:test";
import assert from "node:assert/strict";
import { earliestIsoDate } from "../lib/subscriptions/history";
import { buildPeriodFields } from "../lib/subscriptions/period";

test("earliestIsoDate picks the earliest valid timestamp across subscription and payment dates", () => {
  const result = earliestIsoDate([
    "2026-12-01T10:00:00.000Z",
    null,
    "not-a-date",
    "2026-01-15T08:30:00.000Z",
    "2026-06-20T12:00:00.000Z",
  ]);
  assert.equal(result, "2026-01-15T08:30:00.000Z");
});

test("buildPeriodFields preserves original started_at when renewing an existing subscription", async () => {
  const originalStart = "2026-01-10T00:00:00.000Z";
  const currentExpiry = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();

  const mockSupabase = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: {
              started_at: originalStart,
              expires_at: currentExpiry,
              status: "active",
              paystack_reference: "old-ref",
              reminders_sent: [7],
              grace_notified: false,
              expired_notified: false,
            },
          }),
        }),
      }),
    }),
  } as unknown as Parameters<typeof buildPeriodFields>[0];

  const fields = await buildPeriodFields(mockSupabase, "user-123", {
    cycle: "monthly",
    reference: "new-ref",
  });

  assert.equal(fields.started_at, originalStart);
  assert.ok(new Date(fields.expires_at).getTime() > new Date(currentExpiry).getTime());
});
