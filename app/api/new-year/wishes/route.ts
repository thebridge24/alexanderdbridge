import { NextRequest, NextResponse } from "next/server";
import { checkWish, GUEST_NAME, WISH_CHANNEL, WISH_EVENT, WISH_HISTORY, type Wish } from "@/lib/newYear/wishes";
import { getPusherChannels } from "@/lib/pusher/server";
import { createSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { getUserVerificationTier } from "@/lib/utils/verification";

export const dynamic = "force-dynamic";

const COOLDOWN_MS = 5_000;
// Many phones can share one address on mobile networks, so guests are tracked per device as well
const lastPosted = new Map<string, number>();
const recentByAddress = new Map<string, number[]>();
const ADDRESS_LIMIT_PER_MINUTE = 60;

function isTooSoon(sender: string, address: string): boolean {
  const now = Date.now();
  const recent = (recentByAddress.get(address) ?? []).filter((time) => now - time < 60_000);
  if (now - (lastPosted.get(sender) ?? 0) < COOLDOWN_MS || recent.length >= ADDRESS_LIMIT_PER_MINUTE) return true;
  if (lastPosted.size > 5_000) lastPosted.clear();
  if (recentByAddress.size > 5_000) recentByAddress.clear();
  lastPosted.set(sender, now);
  recentByAddress.set(address, [...recent, now]);
  return false;
}

export async function GET() {
  if (!isSupabaseConfigured()) return NextResponse.json({ wishes: [] });

  const { data, error } = await createSupabaseAdmin()
    .from("new_year_wishes")
    .select("id, author_name, author_avatar, verification_tier, body")
    .eq("hidden", false)
    .order("created_at", { ascending: false })
    .limit(WISH_HISTORY);

  if (error) {
    console.error("Failed to load New Year wishes:", error.message);
    return NextResponse.json({ wishes: [] });
  }

  const wishes: Wish[] = data.reverse().map((row) => ({
    id: row.id,
    name: row.author_name,
    avatarUrl: row.author_avatar,
    tier: row.verification_tier,
    body: row.body,
  }));
  return NextResponse.json({ wishes });
}

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as { body?: unknown; deviceId?: unknown } | null;
  const checked = checkWish(payload?.body);
  if ("error" in checked) return NextResponse.json({ error: checked.error }, { status: 400 });

  const supabase = isSupabaseConfigured() ? createSupabaseAdmin() : null;

  // Name, photo and badge come from the signed-in account only, never from the request body
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  const user = token && supabase ? (await supabase.auth.getUser(token)).data.user : null;
  const metadata = user?.user_metadata ?? null;

  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const sender = user?.id ?? `${address}:${String(payload?.deviceId ?? "")}`;
  if (isTooSoon(sender, address)) {
    return NextResponse.json({ error: "Give it a few seconds before the next wish" }, { status: 429 });
  }

  const wish: Wish = {
    id: crypto.randomUUID(),
    name: String(metadata?.full_name || metadata?.name || GUEST_NAME).slice(0, 60),
    avatarUrl: metadata?.avatar_url || metadata?.picture || null,
    tier: getUserVerificationTier({ metadata }),
    body: checked.body,
  };

  // Saving is what lets late arrivals see it. The live broadcast still happens if saving fails.
  const saved = supabase
    ? await supabase.from("new_year_wishes").insert({
        id: wish.id,
        author_user_id: user?.id ?? null,
        author_name: wish.name,
        author_avatar: wish.avatarUrl,
        verification_tier: wish.tier,
        body: wish.body,
      })
    : null;
  if (saved?.error) console.error("Failed to save New Year wish:", saved.error.message);

  let broadcast = false;
  try {
    const pusher = getPusherChannels();
    if (pusher) {
      await pusher.trigger(WISH_CHANNEL, WISH_EVENT, wish);
      broadcast = true;
    }
  } catch (error) {
    console.error("Failed to broadcast New Year wish:", error);
  }

  if (!broadcast && (!saved || saved.error)) {
    return NextResponse.json({ error: "Could not send your wish. Try again." }, { status: 503 });
  }
  return NextResponse.json({ wish });
}
