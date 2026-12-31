import { NextRequest, NextResponse } from "next/server";
import { summarize, type Viewer } from "@/lib/newYear/presence";
import { createSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Held in memory, which is enough for one server process
const viewers = new Map<string, Viewer>();
const profiles = new Map<string, { id: string; name: string | null; avatarUrl: string | null }>();

/** Looks the account up once per token, not on every heartbeat. */
async function findProfile(token: string) {
  const known = profiles.get(token);
  if (known) return known;
  if (!isSupabaseConfigured()) return null;

  const { user } = (await createSupabaseAdmin().auth.getUser(token)).data;
  if (!user) return null;

  const profile = {
    id: user.id,
    name: String(user.user_metadata?.full_name || user.user_metadata?.name || "") || null,
    avatarUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
  };
  if (profiles.size > 2_000) profiles.clear();
  profiles.set(token, profile);
  return profile;
}

/** A heartbeat from one open page. Replies with who is watching now. */
export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as { deviceId?: unknown } | null;
  const deviceId = String(payload?.deviceId ?? "").slice(0, 64);
  if (!deviceId) return NextResponse.json({ error: "Missing device" }, { status: 400 });

  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  const profile = token ? await findProfile(token) : null;

  // One person, one count: signing in replaces the guest entry for the same device
  if (profile) viewers.delete(deviceId);
  if (viewers.size < 50_000) {
    viewers.set(profile?.id ?? deviceId, {
      name: profile?.name ?? null,
      avatarUrl: profile?.avatarUrl ?? null,
      seenAt: Date.now(),
    });
  }

  return NextResponse.json(summarize(viewers, Date.now()));
}
