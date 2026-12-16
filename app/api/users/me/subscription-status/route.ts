import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { assertSupabaseConfigured } from "@/lib/api/responses";
import { getSignedInUserId } from "@/lib/audio/access";
import { classifySubscription } from "@/lib/subscriptions/nudge";
import { VERIFICATION_TIERS } from "@/lib/utils/verification";

// The signed-in user's subscription state: active, expired, or none (signed out counts as none)
export async function GET(request: NextRequest) {
  const configError = assertSupabaseConfigured();
  if (configError) return configError;

  const supabase = createSupabaseAdmin();
  const userId = await getSignedInUserId(request, supabase);
  if (!userId) {
    return NextResponse.json({ state: "none" }, { headers: { "Cache-Control": "private, no-store" } });
  }

  const { data, error } = await supabase
    .from("user_subscriptions")
    .select("plan_type, status, expires_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Their plan's badge tier, so an expired member sees their own badge (reader has no badge)
  const plan = String(data?.plan_type ?? "");
  const tier = plan in VERIFICATION_TIERS ? plan : null;

  return NextResponse.json(
    { state: classifySubscription(data), tier },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
