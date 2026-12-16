import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { assertSupabaseConfigured } from "@/lib/api/responses";
import { getSignedInUserId } from "@/lib/audio/access";
import { classifySubscription } from "@/lib/subscriptions/nudge";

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

  return NextResponse.json(
    { state: classifySubscription(data) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
