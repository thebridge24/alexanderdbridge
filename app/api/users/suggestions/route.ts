
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { assertSupabaseConfigured } from "@/lib/api/responses";
import { fetchAllPages } from "@/lib/supabase/fetchAllPages";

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

    // Every read below is paged and filtered in memory. Passing thousands of ids to `.in()`
    // overflows the request URL limit, and a single select() is capped at 1000 rows.
    const [users, followRows, viewerFollowing, viewerFollowers, subscriptions] =
      await Promise.all([
        // Chat and community identity is stored on the user's streak record.
        fetchAllPages((from, to) =>
          supabase
            .from("user_streaks")
            .select("user_id, display_name, avatar_url")
            .order("user_id")
            .range(from, to),
        ),
        fetchAllPages((from, to) =>
          supabase
            .from("user_follows")
            .select("following_id")
            .order("following_id")
            .order("follower_id")
            .range(from, to),
        ),
        fetchAllPages((from, to) =>
          supabase
            .from("user_follows")
            .select("following_id")
            .eq("follower_id", viewerId)
            .order("following_id")
            .range(from, to),
        ),
        fetchAllPages((from, to) =>
          supabase
            .from("user_follows")
            .select("follower_id")
            .eq("following_id", viewerId)
            .order("follower_id")
            .range(from, to),
        ),
        fetchAllPages((from, to) =>
          supabase
            .from("user_subscriptions")
            .select("user_id, verification_tier")
            .eq("status", "active")
            .order("user_id")
            .range(from, to),
        ),
      ]);

    const suggestedUsers = users.filter((user) => user.user_id !== viewerId);

    if (suggestedUsers.length === 0) {
      return NextResponse.json({ users: [] });
    }

    // Follower counts
    const followerCounts = new Map<string, number>();
    followRows.forEach((row) => {
      followerCounts.set(
        row.following_id,
        (followerCounts.get(row.following_id) ?? 0) + 1,
      );
    });

    // Relationship with the viewer, in both directions
    const followingSet = new Set(viewerFollowing.map((row) => row.following_id));
    const followerSet = new Set(viewerFollowers.map((row) => row.follower_id));

    // Verification tiers
    const tierMap = new Map<string, string>();
    subscriptions.forEach((sub) => {
      if (sub.user_id && sub.verification_tier) {
        tierMap.set(sub.user_id, sub.verification_tier);
      }
    });

    // Return formatted users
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
