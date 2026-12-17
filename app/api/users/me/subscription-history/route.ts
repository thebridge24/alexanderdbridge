import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { assertSupabaseConfigured } from "@/lib/api/responses";
import { getSignedInUserId } from "@/lib/audio/access";
import { fetchUserSubscriptionHistory } from "@/lib/subscriptions/history";

export async function GET(request: NextRequest) {
  const configError = assertSupabaseConfigured();
  if (configError) return configError;

  try {
    const supabase = createSupabaseAdmin();
    const userId = await getSignedInUserId(request, supabase);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: userData } = await supabase.auth.admin.getUserById(userId);
    const email = userData?.user?.email ?? null;

    const result = await fetchUserSubscriptionHistory(supabase, { userId, email });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load subscription history";
    console.error("Failed to load user subscription history:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
