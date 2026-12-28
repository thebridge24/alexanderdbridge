/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { fetchAllPages } from "@/lib/supabase/fetchAllPages";
import { listAllAuthUsers } from "@/lib/supabase/listAllAuthUsers";
import { computeStreaks, countDaysByYear } from "@/lib/utils/streak";

export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseAdmin();

    // 1. Get the currently logged-in user
    const authorization = request.headers.get("authorization");

    let viewerId: string | null = null;

    if (authorization?.startsWith("Bearer ")) {
      const token = authorization.slice("Bearer ".length);

      const { data: authUser, error: authUserError } =
        await supabase.auth.getUser(token);

      if (!authUserError) {
        viewerId = authUser.user?.id ?? null;
      }
    }

    // 2. Fetch all user streaks (paged: one select is capped at 1000 rows)
    const streakRows = await fetchAllPages((from, to) =>
      supabase
        .from("user_streaks")
        .select(
          "user_id, current_streak, best_streak, last_visit_date, display_name, avatar_url, attendance_history, completed_devotionals, created_at",
        )
        .order("user_id")
        .range(from, to),
    );

    // 3. Fetch every auth user, one page at a time
    const authUsers = await listAllAuthUsers(supabase);

    // 4. Map auth users by ID
    const authMap = new Map<string, any>();

    authUsers.forEach((u: any) => {
      authMap.set(u.id, u);
    });

    // 5. Map users who have streak records
    const streaksMapped = streakRows.map((streak) => {
      const authUser = authMap.get(streak.user_id);
      const meta = authUser?.user_metadata || {};

      const computed = computeStreaks(
        streak.attendance_history,
        streak.completed_devotionals,
      );

      return {
  id: streak.user_id,
  name:
    streak.display_name ||
    meta.full_name ||
    meta.name ||
    authUser?.email ||
    "Anonymous User",
  email: authUser?.email || "",
  avatar_url: streak.avatar_url || meta.avatar_url || meta.picture || "",
  banner_url: meta.banner_url || "",
  verification_tier: meta.verification_tier ?? null,
  currentStreak: computed.currentStreak,
  highestStreak: computed.bestStreak,
  daysByYear: countDaysByYear(computed.completedDates),
  lastActiveDate: streak.last_visit_date || "",
  createdAt: streak.created_at || authUser?.created_at,
  lastSignedIn: authUser?.last_sign_in_at,
};
    });

    streaksMapped.sort(
      (a, b) =>
        b.currentStreak - a.currentStreak || b.highestStreak - a.highestStreak,
    );

    // 6. Include auth users without streak records
    const streakUserIds = new Set(streakRows.map((s) => s.user_id));

    const uninitiatedAuthUsers = authUsers
      .filter((u) => !streakUserIds.has(u.id))
      .map((u) => {
        const meta = u.user_metadata || {};

        return {
          id: u.id,
          name: meta.full_name || meta.name || u.email || "Anonymous User",
          email: u.email || "",
          avatar_url: meta.avatar_url || meta.picture || "",
          verification_tier: meta.verification_tier ?? null,
          banner_url: u.user_metadata?.banner_url || "",
          currentStreak: 0,
          highestStreak: 0,
          daysByYear: {} as Record<string, number>,
          lastActiveDate: "",
          createdAt: u.created_at,
          lastSignedIn: u.last_sign_in_at,
        };
      });

    const allUsers = [...streaksMapped, ...uninitiatedAuthUsers];

    // 7. Exclude the currently logged-in user
    const suggestedUsers = allUsers.filter((user) => user.id !== viewerId);

    // 8. Follower counts and who the viewer follows. Read in pages and matched in memory:
    // passing every user id to .in() overflows the request URL limit.
    const [followRows, viewerFollowing] = await Promise.all([
      fetchAllPages((from, to) =>
        supabase
          .from("user_follows")
          .select("following_id")
          .order("following_id")
          .order("follower_id")
          .range(from, to),
      ),
      viewerId
        ? fetchAllPages((from, to) =>
            supabase
              .from("user_follows")
              .select("following_id")
              .eq("follower_id", viewerId)
              .order("following_id")
              .range(from, to),
          )
        : Promise.resolve([]),
    ]);

    const followersCountMap = new Map<string, number>();
    followRows.forEach((row) => {
      followersCountMap.set(
        row.following_id,
        (followersCountMap.get(row.following_id) ?? 0) + 1,
      );
    });
    const followingSet = new Set(viewerFollowing.map((row) => row.following_id));

    // 9. Attach follower count and follow status to each user
    const enrichedUsers = suggestedUsers.map((user) => ({
      ...user,
      followersCount: followersCountMap.get(user.id) ?? 0,
      isFollowing: followingSet.has(user.id),
    }));

    // 10. Return users
    return NextResponse.json(
      { users: enrichedUsers },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (err: any) {
    console.error("Failed to load admin users:", err);

    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 },
    );
  }
}
