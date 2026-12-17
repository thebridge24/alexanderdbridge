import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { assertSupabaseConfigured } from "@/lib/api/responses";
import { fetchUserSubscriptionHistory } from "@/lib/subscriptions/history";

type RouteContext = { params: Promise<{ userId: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const configError = assertSupabaseConfigured();
  if (configError) return configError;

  try {
    const { userId } = await context.params;
    const supabase = createSupabaseAdmin();
    const queryEmail = request.nextUrl.searchParams.get("email")?.trim() || null;

    let email = queryEmail;
    if (!email && userId) {
      const { data: userData } = await supabase.auth.admin.getUserById(userId);
      email = userData?.user?.email ?? null;
    }

    const result = await fetchUserSubscriptionHistory(supabase, {
      userId: userId || null,
      email,
    });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load user subscription history";
    console.error("Failed to load admin user subscription history:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
