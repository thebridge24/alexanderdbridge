"use client";

import React, { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  NavItemConfig,
  GlassBottomNav,
} from "@/app/components/layout/GlassBottomNav";
import {
  HiOutlineUsers,
  HiUsers,
  HiOutlineBookOpen,
  HiBookOpen,
  HiChat,
  HiOutlineChat,
  HiOutlineUser,
  HiUser,
} from "react-icons/hi";
import { LuNotebookPen } from "react-icons/lu";
import { usePathname } from "next/navigation";
import { isChatRoomPath } from "@/lib/nav/routes";
import { useNavBadges } from "@/app/components/layout/useNavBadges";
import ReadTodayPrompt from "@/app/components/layout/ReadTodayPrompt";
import GlobalNotifications from "@/app/components/notifications/GlobalNotifications";

export default function GlobalAppWrapper({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Load authenticated Supabase user profile avatar
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data.session?.user ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUser(session?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const pathname = usePathname();
  const badges = useNavBadges(user?.id ?? null);
  const unreadDevotional = badges.readToday === false;
  const onDevotionalPage =
    pathname === "/devotional" || /^\/devotional\/\d{4}-\d{2}-\d{2}/.test(pathname);

  const userAvatarUrl = user?.user_metadata?.avatar_url || null;

  const navItems: NavItemConfig[] = [
    {
      id: "chats",
      label: "Chats",
      href: "/devotional/chats/direct",
      badge: badges.chat,
      icon: (props) => <HiOutlineChat className={props?.className} />,
      activeIcon: (props) => <HiChat className={props?.className} />,
    },
    {
      id: "community",
      label: "Community",
      href: "/devotional/community",
      icon: (props) => <HiOutlineUsers className={props?.className} />,
      activeIcon: (props) => <HiUsers className={props?.className} />,
    },
    {
      id: "devotional",
      label: "Devotional",
      href: "/devotional",
      badge: unreadDevotional,
      icon: (props) => <HiOutlineBookOpen className={props?.className} />,
      activeIcon: (props) => <HiBookOpen className={props?.className} />,
    },
    // {
    //   id: "journal",
    //   label: "Journal",
    //   href: "/devotional/journal",
    //   icon: (props) => <LuNotebookPen className={props?.className} />,
    //   activeIcon: (props) => <LuNotebookPen className={props?.className} />,
    // },
    {
      id: "account",
      label: "Profile",
      href: "/devotional/profile-settings",
      avatarUrl: userAvatarUrl,
      badge: unreadDevotional || badges.needsSubscription,
      icon: (props) => <HiOutlineUser className={props?.className} />,
      activeIcon: (props) => <HiUser className={`${props?.className} text-primary`} />,
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white relative pb-12">
      {children}
      {/* Global Glass Bottom Navigation */}
      {!isChatRoomPath(pathname) && <GlassBottomNav items={navItems} />}
      <GlobalNotifications userId={user?.id ?? null} />
      <ReadTodayPrompt signedIn={!!user} readToday={badges.readToday} onDevotionalPage={onDevotionalPage} />
    </div>
  );
}