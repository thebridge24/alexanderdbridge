
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { assertSupabaseConfigured } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  const configError = assertSupabaseConfigured();
  if (configError) return configError;

  try {
    const supabase = createSupabaseAdmin();

    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: authData, error: authError } = await supabase.auth.getUser(
      authorization.slice("Bearer ".length),
    );
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const viewerId = authData.user.id;

    // Chat and community identity is stored on the user's streak record.
    const { data: users, error: usersError } = await supabase
      .from("user_streaks")
      .select("user_id, display_name, avatar_url");

    if (usersError) throw usersError;
    if (!users) throw new Error("Suggested users could not be loaded.");

    if (users.length === 0) {
      return NextResponse.json({ users: [] });
    }

    const suggestedUsers = users.filter((user) => user.user_id !== viewerId);
    const userIds = suggestedUsers.map((user) => user.user_id);

    if (userIds.length === 0) {
      return NextResponse.json({ users: [] });
    }

    // Fetch follower counts, both relationship directions, and active tiers.
    const [followsRes, followingRes, followersRes, subsRes] = await Promise.all([
      supabase
        .from("user_follows")
        .select("following_id")
        .in("following_id", userIds),

      supabase
        .from("user_follows")
        .select("following_id")
        .eq("follower_id", viewerId)
        .in("following_id", userIds),

      supabase
        .from("user_follows")
        .select("follower_id")
        .eq("following_id", viewerId)
        .in("follower_id", userIds),

      supabase
        .from("user_subscriptions")
        .select("user_id, verification_tier")
        .in("user_id", userIds)
        .eq("status", "active"),
    ]);

    if (followsRes.error) throw followsRes.error;
    if (followingRes.error) throw followingRes.error;
    if (followersRes.error) throw followersRes.error;
    if (subsRes.error) throw subsRes.error;

    // 3. Calculate follower counts
    const followerCounts = new Map<string, number>();

    (followsRes.data ?? []).forEach((row) => {
      followerCounts.set(
        row.following_id,
        (followerCounts.get(row.following_id) ?? 0) + 1,
      );
    });

    // 4. Identify users I already follow
    const followingSet = new Set(
      (followingRes.data ?? []).map((row) => row.following_id),
    );
    const followerSet = new Set(
      (followersRes.data ?? []).map((row) => row.follower_id),
    );

    // 5. Verification tiers
    const tierMap = new Map<string, string>();

    (subsRes.data ?? []).forEach((sub) => {
      if (sub.user_id && sub.verification_tier) {
        tierMap.set(sub.user_id, sub.verification_tier);
      }
    });

    // 6. Return formatted users
    const formattedUsers = suggestedUsers.map((user) => {
      const name = user.display_name?.trim() || "Bridge Believer";
      const isFollowing = followingSet.has(user.user_id);
      const isFollower = followerSet.has(user.user_id);

      return {
        id: user.user_id,
        name,
        handle: `@${name.toLowerCase().replace(/\s+/g, "")}`,
        avatarUrl: user.avatar_url?.trim() || "",
        followersCount: followerCounts.get(user.user_id) ?? 0,
        isFollowing,
        isFollower,
        isMutual: isFollowing && isFollower,
        verificationTier: tierMap.get(user.user_id) ?? null,
      };
    });

    return NextResponse.json(
      { users: formattedUsers },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (err: unknown) {
    console.error("Failed to fetch suggested users:", err);

    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}
