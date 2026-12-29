/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { Fragment, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { IoCheckmark } from "react-icons/io5";
import { FaHeart, FaRegHeart, FaRegCommentDots } from "react-icons/fa6";
import {
  DEVOTIONALS_DATA,
  MONTH_THEME,
  Devotional,
} from "../../data/devotionalData";
import { useParams, useRouter } from "next/navigation";
import { getSessionId, getStoredUserName, storeUserName } from "@/lib/session";
import { formatRelativeTime } from "@/lib/utils/date";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

import { Comment, Reply } from "@/app/components/CommentItem";
import { CommentSlideUpModal } from "@/app/components/CommentSlideUpModal";
import YesterdayPromptCallout from "@/app/components/YesterdayPromptCallout";
import StreakFooterBanner from "@/app/components/StreakFooterBanner";
import MonthlyCelebration from "./MonthlyCelebration";
import StreakFloatingButton from "@/app/components/StreakFloatingButton";
import { BiShare } from "react-icons/bi";
import StreakCelebrationModal from "@/app/components/StreakCelebrationModal";
import StreakDrawer from "@/app/components/StreakDrawer";
import { useStreakTracker } from "@/app/hooks/useStreakTracker";
import BackgroundMusic from "./BackgroundMusic";
import Header from "@/app/components/Header";
import AuthModal from "@/alexanderdbridge/app/auth/Authmodal";
import DevotionalArticle from "@/app/components/DevotionalArticle";
import ReminderTimePicker from "@/app/components/ReminderTimePicker";
import Survey from "@/app/components/Survey";
import { AuthorMessageModal } from "@/app/components/AuthorMessageModal";
import { PwaInstallButton } from "@/app/components/PwaInstallBtn";
import BibleStudyCard from "./BibleStudyCard";
import Preloader from "@/app/components/ui/Preloader";
import VerificationCelebrationModal from "@/app/components/VerificationCelebrationModal";
import { haptic } from "@/lib/haptics";
import { DevotionalDatePicker } from "@/app/components/dates/DevotionalDatePicker";
import { MONTH_NAMES, monthOf, parseDateKey } from "@/lib/dates/calendar";
import { pickDevotional, startsNewMonth } from "@/lib/dates/devotionals";
import { SubscriptionNudge } from "@/app/components/subscription/SubscriptionNudge";
import { AudioDevotionalScreen } from "@/app/components/audio/AudioDevotionalScreen";
import { WrappedTrigger } from "@/app/components/wrapped/WrappedTrigger";

type IntroStage = "logo" | "day" | "theme" | "done";

// The intro plays when the app opens. Moving to another date goes straight to the devotional.
let hasPlayedIntro = false;

// Framer Motion Animation Kinematics Configuration
const screenVariants: Variants = {
  hidden: { opacity: 0, scale: 0.99 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    scale: 1.01,
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
  },
};

const contentVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

const cinematicVariants: Variants = {
  hidden: { opacity: 0, y: 15, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.215, 0.61, 0.355, 1.0] },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: "blur(10px)",
    transition: { duration: 0.5, ease: "easeInOut" },
  },
};

export default function DevotionalView({ devotional }: { devotional: any }) {
  const params = useParams();
  const router = useRouter();

  const urlDateString = params?.dateString as string | undefined;
  const [isFloatingVisible, setIsFloatingVisible] = useState<boolean>(true);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Authentication State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [userName, setUserName] = useState<string>("");
  const [userVerificationTier, setUserVerificationTier] = useState<
    string | null
  >(null);
  // Streak state & hooks
  const [isStreakDrawerOpen, setIsStreakDrawerOpen] = useState(false);
  const {
    streakData,
    newlyUnlockedMedal,
    clearNewMedalAlert,
    dwellSeconds,
    minDwellSeconds,
    todayCompleted,
    markTodayComplete,
  } = useStreakTracker(user?.id);

  // Helper function to reset the auto-hide timer
  const startHideTimer = (delayMs: number) => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setIsFloatingVisible(false);
    }, delayMs);
  };

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      setIsAuthLoading(false);
      if (sessionUser?.user_metadata?.full_name && !userName) {
        setUserName(sessionUser.user_metadata.full_name);
        storeUserName(sessionUser.user_metadata.full_name);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsAuthLoading(false);
      if (session?.user?.user_metadata?.full_name && !userName) {
        setUserName(session.user.user_metadata.full_name);
        storeUserName(session.user.user_metadata.full_name);
      }
    });

    return () => subscription.unsubscribe();
  }, [userName]);

  useEffect(() => {
    let cancelled = false;

    async function fetchUserVerificationTier() {
      if (!user) {
        setUserVerificationTier(null);
        return;
      }

      try {
        const supabase = createSupabaseBrowserClient();
        const session = (await supabase?.auth.getSession())?.data?.session;

        if (!session?.access_token) {
          setUserVerificationTier(null);
          return;
        }

        const res = await fetch("/api/users/verification", {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          cache: "no-store",
        });

        if (!res.ok) {
          setUserVerificationTier(null);
          return;
        }

        const data = await res.json();

        if (!cancelled) {
          setUserVerificationTier(data.verification_tier ?? null);
        }
      } catch (error) {
        console.error("Failed to fetch user verification tier:", error);

        if (!cancelled) {
          setUserVerificationTier(null);
        }
      }
    }

    fetchUserVerificationTier();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // 1. Initial load 10s auto-hide timer
  useEffect(() => {
    startHideTimer(10000);
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  // 2. Scroll listener to show column and trigger 4s hide delay when scrolling stops
  useEffect(() => {
    const handleScroll = () => {
      setIsFloatingVisible(true);
      startHideTimer(4000);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Starts empty so the loader shows until the API responds (no flash of hardcoded content)
  const [devotionalsList, setDevotionalsList] = useState<Devotional[]>([]);
  const [currentDevotional, setCurrentDevotional] = useState<Devotional | null>(
    null,
  );
  const [todayDateString, setTodayDateString] = useState<string>("");
  const [liked, setLiked] = useState<boolean>(false);
  const [likeCount, setLikeCount] = useState<number>(0);
  const [viewsCount, setViewsCount] = useState<number>(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState<string>("");
  const [monthTheme, setMonthTheme] = useState<string>(MONTH_THEME);

  // The theme comes from the database, so it doesn't need a code change each month
  useEffect(() => {
    fetch("/api/devotional/theme")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.title) setMonthTheme(data.title);
      })
      .catch(() => {});
  }, []);

  // Modal & Reply states
  const [isCommentModalOpen, setIsCommentModalOpen] = useState<boolean>(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyingToName, setReplyingToName] = useState<string | null>(null);
  const [audioScreenOpen, setAudioScreenOpen] = useState(false);
  // The recording for this devotional, if one has been uploaded
  const [devotionalAudio, setDevotionalAudio] = useState<{
    audioUrl: string;
    durationSeconds: number;
    totalPlays?: number;
  } | null>(null);

  useEffect(() => {
    const date = currentDevotional?.dateString;
    if (!date) return;
    let cancelled = false;
    fetch(`/api/devotionals/${date}/audio`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setDevotionalAudio(data?.audioUrl ? data : null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentDevotional?.dateString]);

  // Asks the server before each new play. Free listeners get a few plays, then a subscribe prompt.
  const handleAudioPlayRequest = async (): Promise<boolean> => {
    const date = currentDevotional?.dateString;
    if (!date) return false;
    const supabase = createSupabaseBrowserClient();
    const token = (await supabase?.auth.getSession())?.data?.session?.access_token;
    if (!token) {
      requireSignIn();
      return false;
    }
    const res = await fetch(`/api/devotionals/${date}/audio/play`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return true;
    if (data.limitReached) {
      if (confirm(`${data.error}\n\nOpen subscriptions now?`)) router.push("/support");
    } else {
      alert(data.error || "Could not play this recording");
    }
    return false;
  };

  // Bumped to put the cursor back in the comment box (used when an edit starts)
  const [composerFocusToken, setComposerFocusToken] = useState(0);
  // Set while the composer is editing an existing comment or reply
  const [editingTarget, setEditingTarget] = useState<{
    commentId: string;
    replyId?: string;
  } | null>(null);
  const [highlightedCommentId, setHighlightedCommentId] = useState<
    string | null
  >(null);
  const [isSubmittingComment, setIsSubmittingComment] =
    useState<boolean>(false);
  const [isReminderPickerOpen, setIsReminderPickerOpen] =
    useState<boolean>(false);

  // Preloader & Interaction states
  const [introStage, setIntroStage] = useState<IntroStage>(hasPlayedIntro ? "done" : "logo");
  const [copied, setCopied] = useState<boolean>(false);

  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Deep Link handler for ?comment=... and ?reply=...
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urlParams = new URLSearchParams(window.location.search);
    const commentParam = urlParams.get("comment");
    const replyParam = urlParams.get("reply");

    if (commentParam) {
      setIsCommentModalOpen(true);
      setHighlightedCommentId(commentParam);
      if (replyParam) {
        setReplyingToId(commentParam);
      }
      const timer = setTimeout(() => {
        setHighlightedCommentId(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Welcome Email Trigger on user authentication (idempotent, sent once via Resend)
  useEffect(() => {
    if (!user) return;
    async function triggerWelcomeEmail() {
      try {
        const supabase = createSupabaseBrowserClient();
        const session = (await supabase?.auth.getSession())?.data?.session;
        if (!session?.access_token) return;

        await fetch("/api/email/welcome", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
        });
      } catch (err) {
        console.error("Welcome email check failed:", err);
      }
    }
    triggerWelcomeEmail();
  }, [user]);

  // Prompt reminder time picker once after intro finishes if user hasn't configured it yet
  useEffect(() => {
    if (introStage !== "done" || !user) return;
    if (typeof window === "undefined") return;

    const configured = localStorage.getItem(
      "bridge_devotional_reminder_configured",
    );
    if (!configured) {
      const timer = setTimeout(() => {
        setIsReminderPickerOpen(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [introStage, user]);

  // Preloader Stage Controls
  useEffect(() => {
    if (hasPlayedIntro) return;
    const timer1 = setTimeout(() => setIntroStage("day"), 1800);
    const timer2 = setTimeout(() => setIntroStage("theme"), 4000);
    const timer3 = setTimeout(() => {
      hasPlayedIntro = true;
      setIntroStage("done");
    }, 7000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // 1. Fetch dynamic devotionals from API on mount
  useEffect(() => {
    async function fetchDevotionals() {
      try {
        const res = await fetch("/api/devotionals");
        if (res.ok) {
          const data = await res.json();
          if (data.devotionals && data.devotionals.length > 0) {
            setDevotionalsList(data.devotionals);
            return;
          }
        }
      } catch (err) {
        console.error("Error loading devotionals:", err);
      }
      // Offline fallback only: use bundled data if the API failed or returned nothing
      setDevotionalsList(DEVOTIONALS_DATA);
    }
    fetchDevotionals();
  }, []);

  // 2. Live Client-Side Date Calculation & Data Association Layer
  useEffect(() => {
    const today = new Date();
    const formattedToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setTodayDateString(formattedToday);

    if (devotionalsList.length === 0) return;

    const targetDate = urlDateString || formattedToday;
    const activeEntry = pickDevotional(devotionalsList, targetDate, formattedToday);

    if (
      activeEntry &&
      (!currentDevotional ||
        currentDevotional.dateString !== activeEntry.dateString)
    ) {
      setCurrentDevotional(activeEntry);
    }
  }, [devotionalsList, urlDateString]);

  // 3. Load stats, views, and comments when active devotional changes
  useEffect(() => {
    if (!currentDevotional) return;

    const date = currentDevotional.dateString;
    const sessionId = getSessionId();

    const storedName = getStoredUserName();
    if (storedName) {
      setUserName(storedName);
    }

    async function recordView() {
      try {
        const res = await fetch(`/api/devotionals/${date}/view`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        if (res.ok) {
          const data = await res.json();
          setViewsCount(data.viewCount);
        }
      } catch (err) {
        console.error("Error recording view:", err);
      }
    }

    async function fetchStats() {
      try {
        const res = await fetch(
          `/api/devotionals/${date}/stats?sessionId=${sessionId}&_t=${Date.now()}`,
          {
            cache: "no-store",
          },
        );
        if (res.ok) {
          const data = await res.json();
          setLikeCount(data.likeCount);
          setLiked(data.liked);
          if (data.viewCount !== undefined) {
            setViewsCount(data.viewCount);
          }
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    }

    async function fetchComments() {
      try {
        const res = await fetch(
          `/api/devotionals/${date}/comments?sessionId=${sessionId}&_t=${Date.now()}`,
          {
            cache: "no-store",
          },
        );
        if (res.ok) {
          const data = await res.json();
          const mappedComments = (data.comments || []).map((c: any) => ({
            id: c.id,
            name: c.author_name,
            text: c.body,
            timestamp: formatRelativeTime(c.created_at),
            likes: c.like_count ?? 0,
            impressions: c.impressions ?? 0,
            liked: Boolean(c.liked),
            authorUserId: c.author_user_id || undefined,
            avatarUrl: c.author_avatar || undefined,
            authorVerificationTier: c.author_verification_tier ?? null,
            streakCount: c.author_streak || 0,
            replies: (c.replies || []).map((r: any) => ({
              id: r.id,
              name: r.author_name,
              text: r.body,
              timestamp: formatRelativeTime(r.created_at),
              impressions: r.impressions ?? 0,

              // Reply likes
              likes: r.like_count ?? 0,
              liked: r.liked ?? false,

              authorUserId: r.author_user_id || undefined,
              avatarUrl: r.author_avatar || undefined,
              authorVerificationTier: r.author_verification_tier ?? null,
              streakCount: r.author_streak || 0,
            })),
          }));
          setComments(mappedComments);

          // Record that this viewer saw these comments (each viewer counts once)
          const seen = [
            ...mappedComments.map((c: { id: string }) => ({
              type: "comment",
              id: c.id,
            })),
            ...mappedComments.flatMap((c: { replies: { id: string }[] }) =>
              c.replies.map((r) => ({ type: "reply", id: r.id })),
            ),
          ];
          if (seen.length > 0) {
            fetch("/api/comments/impressions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sessionId, items: seen }),
            }).catch(() => {});
          }
        }
      } catch (err) {
        console.error("Error loading comments:", err);
      }
    }

    recordView().then(async () => {
      fetchStats();
      if (user) {
        const supabase = createSupabaseBrowserClient();
        const session = (await supabase?.auth.getSession())?.data?.session;
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (session?.access_token)
          headers["Authorization"] = `Bearer ${session.access_token}`;

        fetch(`/api/devotionals/${date}/visitors`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            userId: user.id,
            displayName:
              user.user_metadata?.full_name || user.user_metadata?.name || "",
            avatarUrl:
              user.user_metadata?.avatar_url ||
              user.user_metadata?.picture ||
              "",
          }),
        }).catch(() => {});
      }
    });
    fetchComments();
  }, [currentDevotional, user]);

  useEffect(() => {
    const strip = scrollContainerRef.current;
    const selected = strip?.querySelector<HTMLElement>(`[data-date="${currentDevotional?.dateString}"]`);
    if (!strip || !selected) return;

    // Land on the chosen day at once; animating past months of days is slow
    strip.scrollTo({
      left: selected.offsetLeft - strip.offsetLeft - (strip.clientWidth - selected.clientWidth) / 2,
      behavior: "instant",
    });
  }, [currentDevotional]);

  const handleLikeToggle = async (): Promise<void> => {
    if (!currentDevotional) return;

    if (!user) {
      requireSignIn();
      return;
    }

    const date = currentDevotional.dateString;
    const sessionId = getSessionId();

    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));

    try {
      const res = await fetch(`/api/devotionals/${date}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) {
        const data = await res.json();
        setLikeCount(data.likeCount);
        setLiked(data.liked);
      }
    } catch (err) {
      console.error("Error toggling like:", err);
      setLiked(liked);
      setLikeCount((prev) => (liked ? prev + 1 : prev - 1));
    }
  };
  useEffect(() => {
    if (introStage === "done") {
      setIsCelebrationOpen(true);
    }
  }, [introStage]);

  const handleShare = async () => {
    if (!currentDevotional) return;

    const shareData = {
      title: `${currentDevotional.topic} | Daily Devotional`,
      text: `Read today's devotional: "${currentDevotional.topic}"`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCommentSubmit = (
    e: React.FormEvent,
    mentionedUserIds: string[] = [],
  ): void => {
    haptic(15);
    e.preventDefault();
    if (!commentText.trim() || isSubmittingComment) return;

    if (!user) {
      requireSignIn();
      return;
    }

    executePostComment(userName.trim(), mentionedUserIds);
  };

  const handleDeleteComment = async (
    commentId: string,
    replyId?: string,
  ): Promise<void> => {
    haptic(15);
    if (!confirm(replyId ? "Delete this reply?" : "Delete this comment?"))
      return;
    try {
      const supabase = createSupabaseBrowserClient();
      const token = (await supabase?.auth.getSession())?.data?.session
        ?.access_token;
      const endpoint = replyId
        ? `/api/replies/${replyId}`
        : `/api/comments/${commentId}`;
      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");

      setComments((prev) =>
        replyId
          ? prev.map((c) =>
              c.id === commentId
                ? {
                    ...c,
                    replies: (c.replies || []).filter((r) => r.id !== replyId),
                  }
                : c,
            )
          : prev.filter((c) => c.id !== commentId),
      );
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  const executePostComment = async (
    name: string,
    mentionedUserIds: string[] = [],
  ): Promise<void> => {
    if (!currentDevotional) return;
    if (!user) {
      requireSignIn();
      return;
    }

    const date = currentDevotional.dateString;

    // Editing an existing comment or reply instead of posting a new one
    if (editingTarget) {
      setIsSubmittingComment(true);
      try {
        const supabase = createSupabaseBrowserClient();
        const token = (await supabase?.auth.getSession())?.data?.session
          ?.access_token;
        const endpoint = editingTarget.replyId
          ? `/api/replies/${editingTarget.replyId}`
          : `/api/comments/${editingTarget.commentId}`;
        const res = await fetch(endpoint, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token ?? ""}`,
          },
          body: JSON.stringify({ text: commentText }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update comment");

        const newText = commentText.trim();
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== editingTarget.commentId) return c;
            if (!editingTarget.replyId) return { ...c, text: newText };
            return {
              ...c,
              replies: (c.replies || []).map((r) =>
                r.id === editingTarget.replyId ? { ...r, text: newText } : r,
              ),
            };
          }),
        );
        setCommentText("");
        setEditingTarget(null);
      } catch (err: any) {
        alert(err.message || "Failed to update comment");
      } finally {
        setIsSubmittingComment(false);
      }
      return;
    }

    setIsSubmittingComment(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const session = (await supabase?.auth.getSession())?.data?.session;
      let verificationTier: string | null = null;

      try {
        const verificationRes = await fetch("/api/users/verification", {
          headers: session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {},
          cache: "no-store",
        });

        if (verificationRes.ok) {
          const verificationData = await verificationRes.json();
          verificationTier = verificationData.verification_tier ?? null;
        }
      } catch (error) {
        console.error("Failed to fetch verification tier:", error);
      }
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      if (replyingToId) {
        // Format reply text with recipient handle if not already prefixed
        const formattedReplyText =
          replyingToName &&
          !commentText
            .trim()
            .toLowerCase()
            .startsWith(`@${replyingToName.toLowerCase()}`)
            ? `@${replyingToName} ${commentText.trim()}`
            : commentText.trim();

        // Post Reply
        const res = await fetch(`/api/comments/${replyingToId}/replies`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            name,
            text: formattedReplyText,
            avatarUrl:
              user?.user_metadata?.avatar_url ||
              user?.user_metadata?.picture ||
              undefined,
            authorUserId: user?.id || undefined,
          }),
        });

        if (res.ok) {
          const data = await res.json();
     const newReply: Reply = {
  id: data.reply.id,
  name: data.reply.author_name,
  text: data.reply.body,
  timestamp: "Just now",

  // Reply engagement defaults
  impressions: 0,
  likes: 0,
  liked: false,

  avatarUrl:
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    undefined,
  authorUserId: user?.id || undefined,
  authorVerificationTier:
    data.reply.author_verification_tier ?? verificationTier,
  streakCount:
    data.reply.author_streak ?? streakData?.currentStreak ?? 0,
};
          setComments((prev) =>
            prev.map((c) => {
              if (c.id === replyingToId) {
                return {
                  ...c,
                  replies: [...(c.replies || []), newReply],
                };
              }
              return c;
            }),
          );

          setCommentText("");
          setReplyingToId(null);
          setReplyingToName(null);
        } else {
          const data = await res.json();
          alert(data.error || "Failed to post reply");
        }
      } else {
        // Post Top-level Comment
        const res = await fetch(`/api/devotionals/${date}/comments`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            name,
            text: commentText,
            avatarUrl:
              user?.user_metadata?.avatar_url ||
              user?.user_metadata?.picture ||
              undefined,
            authorUserId: user?.id || undefined,
            mentionedUserIds,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const newComment: Comment = {
            id: data.comment.id,
            name: data.comment.author_name,
            text: data.comment.body,
            timestamp: "Just now",
            likes: 0,
            liked: false,
            replies: [],
            avatarUrl:
              user?.user_metadata?.avatar_url ||
              user?.user_metadata?.picture ||
              undefined,
            authorUserId: user?.id || undefined,
            authorVerificationTier:
              data.comment.author_verification_tier ?? verificationTier,
            streakCount:
              data.comment.author_streak ?? streakData?.currentStreak ?? 0,
          };

          setComments((prev) => [newComment, ...prev]);
          setCommentText("");
        } else {
          const data = await res.json();
          alert(data.error || "Failed to post comment");
        }
      }
    } catch (err) {
      console.error("Error posting comment/reply:", err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleCommentLike = async (commentId: string, replyId?: string) => {
    if (!user) {
      requireSignIn();
      return;
    }

    const sessionId = getSessionId();
    const isReply = Boolean(replyId);

    // Optimistically update only the selected item.
    setComments((prev) =>
      prev.map((comment) => {
        if (comment.id !== commentId) return comment;

        if (isReply) {
          return {
            ...comment,
            replies: (comment.replies || []).map((reply) => {
              if (reply.id !== replyId) return reply;

              const wasLiked = reply.liked;

              return {
                ...reply,
                liked: !wasLiked,
                likes: wasLiked
                  ? Math.max((reply.likes ?? 0) - 1, 0)
                  : (reply.likes ?? 0) + 1,
              };
            }),
          };
        }

        const wasLiked = comment.liked;

        return {
          ...comment,
          liked: !wasLiked,
          likes: wasLiked ? Math.max(comment.likes - 1, 0) : comment.likes + 1,
        };
      }),
    );

    try {
      const supabase = createSupabaseBrowserClient();
      const session = (await supabase?.auth.getSession())?.data?.session;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const endpoint = isReply
        ? `/api/replies/${replyId}/like`
        : `/api/comments/${commentId}/like`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({
          sessionId,
          actorUserId: user.id,
          actorName: user.user_metadata?.full_name || userName || undefined,
          actorAvatar:
            user.user_metadata?.avatar_url ||
            user.user_metadata?.picture ||
            undefined,
        }),
      });

      if (!res.ok) {
        throw new Error("Unable to update like");
      }

      const data = await res.json();

      // Update the selected item with the confirmed server result.
      setComments((prev) =>
        prev.map((comment) => {
          if (comment.id !== commentId) return comment;

          if (isReply) {
            return {
              ...comment,
             replies: (comment.replies || []).map((reply) =>
                reply.id === replyId
                  ? {
                      ...reply,
                      likes: data.likeCount,
                      liked: data.liked,
                    }
                  : reply,
              ),
            };
          }

          return {
            ...comment,
            likes: data.likeCount,
            liked: data.liked,
          };
        }),
      );
    } catch (err) {
      console.error("Error toggling like:", err);

      // Reload server state so the UI doesn't retain a failed optimistic update.
      // Use your existing comments refresh function here if available.
    }
  };
  const openDevotional = (dateStr: string) => {
    router.push(`/devotional/${dateStr}`);
    setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 500);
  };

  /** "January 2027" for the first devotional of each month, so the strip reads across years. */
  const getMonthHeading = (index: number) => {
    if (!startsNewMonth(devotionalsList, index)) return null;
    const { year, month } = monthOf(parseDateKey(devotionalsList[index].dateString) ?? new Date());
    return { month: MONTH_NAMES[month].slice(0, 3), year };
  };

  const isFutureDate = (dateStr: string) => {
    if (!todayDateString) return false;
    return dateStr > todayDateString;
  };

  const getDayLabel = (dateStr: string) => {
    const d = parseDateKey(dateStr) ?? new Date(dateStr);
    return d.toLocaleDateString("en-US", { weekday: "short" });
  };

  const getDayNumber = (dateStr: string) => {
    return dateStr.split("-")[2];
  };

  // Compute yesterday's date string (YYYY-MM-DD)
  const yesterdayDateString = (() => {
    if (!currentDevotional?.dateString) return "";
    const parts = currentDevotional.dateString.split("-");
    if (parts.length !== 3) return "";
    const [year, month, day] = parts.map(Number);
    const current = new Date(year, month - 1, day);
    current.setDate(current.getDate() - 1);
    return `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(current.getDate()).padStart(2, "0")}`;
  })();

  // Find yesterday's devotional topic dynamically from devotionalsList
  const yesterdayDevotional = devotionalsList.find(
    (d) => d.dateString === yesterdayDateString,
  );
  const yesterdayTopic = yesterdayDevotional?.topic || "Yesterday's Devotional";

  // Check if yesterday's devotional is already read (from local storage or user history)
  const isYesterdayRead = (() => {
    if (!yesterdayDateString || !streakData?.attendanceHistory) return false;
    const record = streakData.attendanceHistory[yesterdayDateString];
    return Boolean(record && record.completed);
  })();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  // "intro": skippable card on a first visit. "required": stays until signed in.
  const [authMode, setAuthMode] = useState<"intro" | "required">("intro");

  // Liking, commenting, playing or following without an account
  const requireSignIn = () => {
    setAuthMode("required");
    setIsAuthModalOpen(true);
  };

  // First visit this session: offer sign-in, but they can skip and keep reading
  useEffect(() => {
    if (isAuthLoading || user) return;
    try {
      if (sessionStorage.getItem("bridge-signin-intro-seen") === "1") return;
      sessionStorage.setItem("bridge-signin-intro-seen", "1");
    } catch {
      /* Storage blocked: show the card once per page load */
    }
    setAuthMode("intro");
    setIsAuthModalOpen(true);
  }, [isAuthLoading, user]);

  // Close the card once they have signed in
  useEffect(() => {
    if (user) setIsAuthModalOpen(false);
  }, [user]);

  if (!currentDevotional) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black px-6 text-center text-neutral-300">
        <div className="flex flex-col items-center justify-center space-y-4">
          <Preloader />{" "}
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-neutral-500">
            Loading Devotional...
          </p>
        </div>
      </div>
    );
  }
  return (
    <motion.div
      variants={screenVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="bg-black text-white selection:bg-neutral-800 relative min-h-screen"
    >
      <MonthlyCelebration />
      <YesterdayPromptCallout
        currentDateString={currentDevotional.dateString}
        yesterdayTopic={yesterdayTopic}
        isYesterdayRead={isYesterdayRead}
      />
        {devotionalAudio?.audioUrl && currentDevotional && (
          <AudioDevotionalScreen
            isOpen={audioScreenOpen}
            onClose={() => setAudioScreenOpen(false)}
            title={currentDevotional.topic}
            coverUrl="https://res.cloudinary.com/annnyure/image/upload/v1792054361/20250129_130645.png"
            audioUrl={devotionalAudio.audioUrl}
            durationSeconds={devotionalAudio.durationSeconds}
            scripture={currentDevotional.memoryVerse}
            liked={liked}
            likeCount={likeCount}
            plays={devotionalAudio.totalPlays ?? 0}
            commentCount={comments.length}
            onLike={handleLikeToggle}
            onComment={() => {
              setAudioScreenOpen(false);
              setIsCommentModalOpen(true);
            }}
            onPlayRequest={handleAudioPlayRequest}
          />
        )}


      {/* Floating Right Side Action Column */}
      <motion.div
        initial={{ x: 0, opacity: 1 }}
        animate={{
          x: isFloatingVisible ? 0 : 100,
          opacity: isFloatingVisible ? 1 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="fixed z-40 bottom-26 right-6 lg:right-[30vw] flex flex-col justify-between gap-4 pointer-events-auto"
      >
        <div className="flex flex-col items-center gap-1 z-40 relative">
          <div onClick={() => setIsStreakDrawerOpen(true)}>
            <StreakFloatingButton />
          </div>

          {/* Like Button & Counter */}
          <button
            type="button"
            onClick={handleLikeToggle}
            className={`flex p-1 transition-transform active:scale-75 ${
              liked ? "text-[#ff0000]" : "text-neutral-300 hover:text-white"
            }`}
          >
            {liked ? (
              <FaHeart className="size-6" />
            ) : (
              <FaRegHeart className="size-5" />
            )}
          </button>
          <span className="font-mono font-medium text-neutral-300 min-w-3 text-xs text-center">
            {likeCount}
          </span>
        </div>

        {/* Floating Comment Button & Counter */}
        <div
          onClick={() => setIsCommentModalOpen(true)}
          className="flex flex-col items-center gap-1 z-40 relative"
        >
          <button
            type="button"
            className="p-1 rounded-full text-neutral-300 hover:text-white active:scale-75 transition-all flex items-center justify-center"
            aria-label="Open Comments"
          >
            <FaRegCommentDots className="size-6" />
          </button>
          <span className="font-mono font-medium text-neutral-300 min-w-3 text-xs text-center">
            {comments.reduce(
              (total, c) => total + 1 + (c.replies?.length || 0),
              0,
            )}{" "}
          </span>
        </div>

        {/* Share Button */}
        <button
          type="button"
          onClick={handleShare}
          className="p-3 rounded-full text-neutral-300 hover:text-white active:scale-75 transition-all border border-white/10 backdrop-blur-xl hover:bg-neutral-800/80 flex items-center justify-center relative z-40"
          aria-label="Share Devotional"
        >
          {copied ? (
            <IoCheckmark className="size-6 text-green-500" />
          ) : (
            <BiShare className="size-6" />
          )}
        </button>

        <BackgroundMusic />

        <PwaInstallButton />

        <div className="absolute top-0 bottom-0 right-0 w-16 bg-linear-to-l from-black/90 via-black/80 to-transparent pointer-events-none z-0" />
      </motion.div>

      {/* Intro Preloader Overlay */}
      <AnimatePresence>
        {introStage !== "done" && (
          <motion.div
            key="preloader-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            className="fixed inset-0 z-99999 bg-black flex flex-col items-center justify-center px-6 h-screen"
          >
            <AnimatePresence mode="wait">
              {introStage === "logo" && (
                <motion.h2
                  key="intro-logo"
                  variants={cinematicVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="text-2xl font-light tracking-[0.25em] uppercase text-neutral-200"
                >
                  Daily Devotional
                </motion.h2>
              )}

              {introStage === "day" && (
                <motion.div
                  key="intro-day"
                  variants={cinematicVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="text-center"
                >
                  <span className="text-[11px] tracking-widest text-neutral-500 uppercase block mb-1 font-medium">
                    Current Progress Day {currentDevotional.dayNumber}
                  </span>
                  <h3 className="text-4xl font-semibold tracking-tight">
                    {currentDevotional.displayDate}
                  </h3>
                </motion.div>
              )}

              {introStage === "theme" && (
                <motion.div
                  key="intro-theme"
                  variants={cinematicVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="text-center max-w-md"
                >
                  <span className="text-[11px] tracking-widest text-neutral-500 uppercase block mb-2 font-medium">
                    Theme: {monthTheme}
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight text-neutral-100">
                    {currentDevotional.topic}
                  </h2>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sign-in prompt for protected actions */}
      {/* Occasional subscribe / renew sheet. Waits until the sign-in card is closed. */}
      {!isAuthModalOpen && <SubscriptionNudge />}

      {/* Shown only when a signed-out visitor tries something that needs an account.
          Reading the devotional does not require signing in. */}
      <AuthModal
        isOpen={isAuthModalOpen}
        required={authMode === "required"}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <div className="fixed top-0 left-0 right-0 h-20 bg-linear-to-b from-black via-black/80 to-transparent pointer-events-none z-40" />

      <Header />
      <div className="w-full max-w-xl mx-auto px-6 pt-24 pb-28 relative z-10">
        <div className="w-full mx-auto relative z-10">
          <div className="w-full mb-4 relative z-50">
            <DevotionalDatePicker
              value={currentDevotional.dateString}
              today={todayDateString}
              dates={devotionalsList.map((item) => item.dateString)}
              isRead={(dateKey) => Boolean(streakData?.attendanceHistory?.[dateKey]?.completed)}
              onSelect={openDevotional}
            />
            <div
              ref={scrollContainerRef}
              className="w-full flex gap-2.5 overflow-x-auto no-scrollbar py-2 px-1 snap-x scroll-smooth"
            >
              {devotionalsList.map((item, index) => {
                const isSelected =
                  item.dateString === currentDevotional.dateString;
                const isFuture = isFutureDate(item.dateString);
                const heading = getMonthHeading(index);

                return (
                  <Fragment key={item.dateString}>
                  {heading && (
                    <div className="flex shrink-0 flex-col items-center justify-center px-1.5 text-center text-neutral-400">
                      <span className="text-sm font-bold">{heading.month}</span>
                      <span className="text-xs tabular-nums">{heading.year}</span>
                    </div>
                  )}
                  <button
                    data-date={item.dateString}
                    disabled={isFuture}
                    onClick={() => openDevotional(item.dateString)}
                    className={`flex flex-col cursor-pointer items-center shrink-0 w-14 snap-center rounded-2xl border transition-all duration-300 group
                    ${isFuture ? "opacity-20 border-transparent pointer-events-none" : ""}
                    ${
                      isSelected
                        ? "bg-[#ff0000] border-white/30 text-white shadow-[0_0_20px_rgba(255,255,255,0.1)] scale-105"
                        : "bg-neutral-900/60 border-neutral-800/60 text-neutral-400 hover:border-neutral-700 hover:bg-neutral-900 hover:text-white"
                    }
                  `}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider pt-2.5 pb-1 block transition-colors
                    ${isSelected ? "text-white" : "text-neutral-500 group-hover:text-neutral-400"}
                  `}
                    >
                      {getDayLabel(item.dateString)}
                    </span>

                    <div
                      className={`w-full text-center bg-black/30 rounded-t-xl font-bold text-base pb-3 pt-0.5
                    ${isSelected ? "text-white" : "text-neutral-200"}
                  `}
                    >
                      {getDayNumber(item.dateString)}
                    </div>
                  </button>
                  </Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Text / Audio switch. Audio opens the full-screen audio devotional. */}
        {devotionalAudio?.audioUrl && (
          <div className="flex justify-center my-4 w-full">
            <div className="inline-flex p-1 rounded-full bg-neutral-900 border border-neutral-800 w-full">
              <button
                type="button"
                onClick={() => setAudioScreenOpen(false)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer w-full text-center ${
                  !audioScreenOpen ? "bg-white text-black" : "text-neutral-400"
                }`}
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => setAudioScreenOpen(true)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer w-full text-center {
                  audioScreenOpen ? "bg-white text-black" : "text-neutral-400"
                }`}
              >
                Audio
              </button>
            </div>
          </div>
        )}

        {/* Reusable Component Insertion */}
        <DevotionalArticle
          devotional={currentDevotional}
          monthTheme={monthTheme}
          viewsCount={viewsCount}
          contentVariants={contentVariants}
        />

        {/* 365 Bible Study Movement Integration */}
        <BibleStudyCard dateString={devotional?.dateString} />
      </div>
      {/* Example test on any day of the month: */}
      <WrappedTrigger
        userId={user?.id || ""}
        currentDate={currentDevotional.dateString}
      />
      {/* Streak Side-Drawer */}
      <StreakDrawer
        isOpen={isStreakDrawerOpen}
        onClose={() => setIsStreakDrawerOpen(false)}
        streakData={streakData}
        userName={userName || "Believer"}
      />

      {/* Streak Celebration Popup Modal */}
      <StreakCelebrationModal
        medal={newlyUnlockedMedal}
        onClose={clearNewMedalAlert}
        userName={userName || "Believer"}
      />

      {/* Daily Devotional Reminder Alarm Picker Modal */}
      <ReminderTimePicker
        isOpen={isReminderPickerOpen}
        onClose={() => setIsReminderPickerOpen(false)}
        userId={user?.id}
      />

      {/* Slide-Up Comment Modal Component */}
      <CommentSlideUpModal
        isOpen={isCommentModalOpen}
        onClose={() => {
          setIsCommentModalOpen(false);
          setReplyingToId(null);
          setReplyingToName(null);
          setEditingTarget(null);
        }}
        currentUserId={user?.id}
        userTier={userVerificationTier}
        onEditComment={(commentId, text, replyId) => {
          haptic(10);
          setEditingTarget({ commentId, replyId });
          setCommentText(text);
          setIsCommentModalOpen(true);
          setComposerFocusToken((t) => t + 1);
        }}
        focusToken={composerFocusToken}
        onDeleteComment={handleDeleteComment}
        comments={comments}
        commentText={commentText}
        setCommentText={setCommentText}
        onSubmitComment={handleCommentSubmit}
        onLikeComment={handleCommentLike}
        replyingToId={replyingToId}
        replyingToName={replyingToName}
        setReplyingTo={(id, name) => {
          setReplyingToId(id);
          setReplyingToName(name);
        }}
        isSubmitting={isSubmittingComment}
        userInitial={userName ? userName.charAt(0).toUpperCase() : "U"}
        userAvatarUrl={user?.user_metadata?.avatar_url}
        highlightedCommentId={highlightedCommentId}
      />

      <StreakFooterBanner
        currentStreak={streakData?.currentStreak || 0}
        dwellSeconds={dwellSeconds}
        minDwellSeconds={minDwellSeconds}
        isAlreadyCompleted={todayCompleted}
        onMarkAsRead={markTodayComplete}
      />

      {/* Dynamic Survey Conditional Render (Shows only if completed count >= 5) */}
      {(() => {
        const history = streakData?.attendanceHistory || {};
        const completedCount = Object.values(history).filter(
          (record: any) => record?.completed === true,
        ).length;

        return completedCount >= 2 ? (
          <AuthorMessageModal
            messageId="v1.5_november_prayer_reminder"
            delayMs={2000}
            title="Hope you are praying? ❤️"
            paragraphs={[
              "Hey, thank you for being part of Bridge Daily. I'm glad we're growing together in God's Word. Keep showing up and keep growing!",
              "I hope you're actually praying and not just reading through the prayer points. God is so intentional about our lives, and we must not become too familiar with these prayers. They are not just there to be read; they are there to be prayed earnestly. Please, take your time, engage your heart, and pray. Don't rush through them. ❤️",
            ]}
          />
        ) : null;
      })()}

      {/* Dynamic Survey Conditional Render (Shows only if completed count >= 5) */}
      {(() => {
        const history = streakData?.attendanceHistory || {};
        const completedCount = Object.values(history).filter(
          (record: any) => record?.completed === true,
        ).length;

        return completedCount >= 5 ? <Survey /> : null;
      })()}

      <VerificationCelebrationModal
        isOpen={introStage === "done" && isCelebrationOpen}
        onClose={() => setIsCelebrationOpen(false)}
      />
    </motion.div>
  );
}
