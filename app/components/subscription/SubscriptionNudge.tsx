/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MdVerified } from "react-icons/md";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { shouldShowNudge, type SubscriptionState } from "@/lib/subscriptions/nudge";
import { VERIFICATION_TIERS } from "@/lib/utils/verification";

const SHOW_AFTER_MS = 4000;
/** Shown when someone has no profile picture (or is signed out) */
const DEFAULT_AVATAR = "/devotional.png";

const readTime = (key: string): number | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? Number(raw) : null;
  } catch {
    return null; // storage blocked: treat as never
  }
};

const writeTime = (key: string) => {
  try {
    localStorage.setItem(key, String(Date.now()));
  } catch {
    /* ignore */
  }
};

/**
 * A small pill that slides up above the nav now and then, asking non-members to subscribe and
 * reminding expired members to renew. Closing it (Later) leaves them alone for several days.
 */
export function SubscriptionNudge() {
  const [state, setState] = useState<SubscriptionState | null>(null);
  const [open, setOpen] = useState(false);
  const [tier, setTier] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const session = (await supabase?.auth.getSession())?.data?.session;
        const token = session?.access_token;
        const res = await fetch("/api/users/me/subscription-status", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        const data = res.ok ? await res.json() : { state: "none" };
        if (cancelled) return;
        const current: SubscriptionState = data.state;
        setState(current);
        setTier(typeof data.tier === "string" ? data.tier : null);
        const meta = session?.user?.user_metadata ?? {};
        setAvatarUrl(meta.avatar_url || meta.picture || "");

        const show = shouldShowNudge({
          state: current,
          lastShownAt: readTime(`bridge-nudge-${current}`),
          dismissedAt: readTime(`bridge-nudge-dismissed-${current}`),
          now: Date.now(),
          random: Math.random(),
        });
        if (!show) return;

        timer = setTimeout(() => {
          if (cancelled) return;
          setOpen(true);
          writeTime(`bridge-nudge-${current}`);
        }, SHOW_AFTER_MS);
      } catch {
        /* Never block the page over this */
      }
    })();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Escape closes the sheet, and snoozes it like Later does
  useEffect(() => {
    if (!open || !state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        writeTime(`bridge-nudge-dismissed-${state}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, state]);

  if (!state || state === "active") return null;

  const expired = state === "expired";
  const label = expired ? "Your Bridge Daily badge has expired" : "Get verified on Bridge Daily";
  const title = expired ? "Your badge has expired" : "Get verified";
  const description = expired
    ? "Renew to get your badge back and keep supporting the platform."
    : "Support Bridge Daily and show a verified badge beside your name.";
  const primary = expired ? "Renew" : "Continue";
  // Their own tier's colour; everyone else gets the standard blue badge as a preview
  const badgeColor = VERIFICATION_TIERS[(tier && tier in VERIFICATION_TIERS ? tier : "supporter") as keyof typeof VERIFICATION_TIERS].hexColor;

  // Later, tapping the dimmed page, or Escape: snooze for several days
  const dismiss = () => {
    setOpen(false);
    writeTime(`bridge-nudge-dismissed-${state}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[9999998]" role="dialog" aria-modal="true" aria-label={label}>
          {/* Dimmed page behind the sheet */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
          />

          <motion.div
            className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-md rounded-t-[2rem] bg-neutral-950 border-t border-x border-white/10 shadow-2xl shadow-black px-6 pt-3"
            style={{ paddingBottom: "max(2rem, env(safe-area-inset-bottom))" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            {/* Grab handle */}
            <div className="mx-auto mb-6 h-1 w-10 rounded-full bg-white/20" aria-hidden />

            <div className="flex flex-col items-center text-center gap-4">
              {/* The person's own picture, with the verified badge on it */}
              <div className="relative">
                <div className="size-24 rounded-full overflow-hidden border-4 border-neutral-800 bg-white">
                  <img
                    src={avatarFailed || !avatarUrl ? DEFAULT_AVATAR : avatarUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="size-full object-cover"
                  />
                </div>
                <span className="absolute -bottom-1 -right-1 rounded-full bg-neutral-950 p-0.5 shadow-lg" aria-hidden>
                  <MdVerified
                    className={`size-10 ${expired ? "grayscale opacity-60" : ""}`}
                    style={{ color: badgeColor }}
                  />
                </span>
              </div>

              <h2 className="text-lg font-bold text-white leading-snug">{title}</h2>
              <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">{description}</p>
            </div>

            <div className="mt-7 flex items-center gap-3">
              <button
                type="button"
                onClick={dismiss}
                className="h-12 px-6 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white text-sm font-semibold cursor-pointer shrink-0"
              >
                Later
              </button>
              <Link
                href="/support"
                onClick={() => setOpen(false)}
                className="flex-1 h-14 rounded-full bg-red-600 hover:bg-red-500 text-white text-base font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-950/50"
              >
                {primary}
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
