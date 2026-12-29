import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { fetchInBatches } from "@/lib/supabase/fetchInBatches";
import { assertSupabaseConfigured } from "@/lib/api/responses";

type Tab = "followers" | "following";

/** 1234 -> "1.2k", 4900000 -> "4.9m", 13 -> "13" */
function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}m`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(count);
}

// The signed-in user's followers or following list. Always scoped to the token's user.
export async function GET(request: NextRequest) {
  const configError = assertSupabaseConfigured();
  if (configError) return configError;

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdmin();
  const { data: authData, error: authError } = await supabase.auth.getUser(
    authorization.slice("Bearer ".length),
  );
  if (authError || !authData?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const viewerId = authData.user.id;

  const tab: Tab = request.nextUrl.searchParams.get("tab") === "following" ? "following" : "followers";

  // Edges pointing at the tab's people: whoever follows me, or whoever I follow
  const { data: edges, error: edgeError } = await (tab === "followers"
    ? supabase.from("user_follows").select("follower_id").eq("following_id", viewerId)
    : supabase.from("user_follows").select("following_id").eq("follower_id", viewerId));
  if (edgeError) {
    return NextResponse.json({ error: edgeError.message }, { status: 500 });
  }

  const userIds = Array.from(
    new Set(
      (edges ?? []).map((row) =>
        tab === "followers" ? (row as { follower_id: string }).follower_id : (row as { following_id: string }).following_id,
      ),
    ),
  );
  if (userIds.length === 0) {
    return NextResponse.json({ users: [] });
  }

  const loadDetails = () =>
    Promise.all([
      fetchInBatches(userIds, (batch) =>
        supabase.from("user_profiles").select("user_id, display_name, full_name, avatar_url").in("user_id", batch),
      ),
      fetchInBatches(userIds, (batch) =>
        supabase.from("user_follows").select("following_id").in("following_id", batch),
      ),
      fetchInBatches(userIds, (batch) =>
        supabase.from("user_follows").select("following_id").eq("follower_id", viewerId).in("following_id", batch),
      ),
      fetchInBatches(userIds, (batch) =>
        supabase.from("user_follows").select("follower_id").eq("following_id", viewerId).in("follower_id", batch),
      ),
      fetchInBatches(userIds, (batch) =>
        supabase
          .from("user_subscriptions")
          .select("user_id, verification_tier")
          .in("user_id", batch)
          .eq("status", "active"),
      ),
    ]);

  let details: Awaited<ReturnType<typeof loadDetails>>;
  try {
    details = await loadDetails();
  } catch (error) {
    console.error("Failed to load connections:", error);
    return NextResponse.json({ error: "Connections could not be loaded." }, { status: 500 });
  }
  const [profiles, followerRows, myFollowing, myFollowers, subscriptions] = details;

  const profileMap = new Map<string, { name: string; avatarUrl: string }>();
  profiles.forEach((p) => {
    profileMap.set(p.user_id, {
      name: p.full_name || p.display_name || "",
      avatarUrl: p.avatar_url || "",
    });
  });

  // Users without a profile row: fall back to their streak record, then their account
  const missingIds = userIds.filter((id) => !profileMap.get(id)?.name);
  if (missingIds.length > 0) {
    const streakRows = await fetchInBatches(missingIds, (batch) =>
      supabase.from("user_streaks").select("user_id, display_name, avatar_url").in("user_id", batch),
    ).catch(() => []);
    streakRows.forEach((s) => {
      const existing = profileMap.get(s.user_id);
      profileMap.set(s.user_id, {
        name: existing?.name || s.display_name || "",
        avatarUrl: existing?.avatarUrl || s.avatar_url || "",
      });
    });
  }

  const stillMissing = userIds.filter((id) => !profileMap.get(id)?.name);
  await Promise.all(
    stillMissing.map(async (id) => {
      const { data } = await supabase.auth.admin.getUserById(id);
      const meta = data?.user?.user_metadata ?? {};
      const name = meta.full_name || meta.name || data?.user?.email?.split("@")[0] || "";
      const existing = profileMap.get(id);
      profileMap.set(id, {
        name: name || "Believer",
        avatarUrl: existing?.avatarUrl || meta.avatar_url || meta.picture || "",
      });
    }),
  );

  const followerCounts = new Map<string, number>();
  followerRows.forEach((r) => {
    followerCounts.set(r.following_id, (followerCounts.get(r.following_id) ?? 0) + 1);
  });

  const iFollow = new Set(myFollowing.map((r) => r.following_id));
  const followsMe = new Set(myFollowers.map((r) => r.follower_id));

  const tierMap = new Map<string, string>();
  subscriptions.forEach((s) => {
    if (s.user_id && s.verification_tier) tierMap.set(s.user_id, s.verification_tier);
  });

  const users = userIds.map((id) => {
    const profile = profileMap.get(id);
    const name = profile?.name ?? "Believer";
    return {
      id,
      name,
      handle: `@${name.toLowerCase().replace(/\s+/g, "")}`,
      avatarUrl: profile?.avatarUrl ?? "",
      followersCount: `${formatCount(followerCounts.get(id) ?? 0)} ${(followerCounts.get(id) ?? 0) === 1 ? "follower" : "followers"}`,
      isFollowing: iFollow.has(id),
      isFollower: followsMe.has(id),
      verificationTier: tierMap.get(id) ?? null,
    };
  });

  return NextResponse.json(
    { users },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
