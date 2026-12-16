"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { shouldShowNudge, type SubscriptionState } from "@/lib/subscriptions/nudge";

const SHOW_AFTER_MS = 4000;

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

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const token = (await supabase?.auth.getSession())?.data?.session?.access_token;
        const res = await fetch("/api/users/me/subscription-status", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        const data = res.ok ? await res.json() : { state: "none" };
        if (cancelled) return;
        const current: SubscriptionState = data.state;
        setState(current);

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
  const title = expired ? "Your badge has expired" : "Get verified on Bridge Daily";
  const description = expired
    ? "Renew your membership to keep your verified badge and keep supporting the work."
    : "Show a verified badge beside your name and help keep the devotional free and running.";
  const primary = expired ? "Renew" : "See plans";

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
              {expired ? (
                <svg viewBox="0 0 64 64" className="size-20" aria-hidden>
                  <path d="M32 8 L58 53 H6 Z" fill="#f59e0b" stroke="#f59e0b" strokeWidth="6" strokeLinejoin="round" />
                  <rect x="29" y="23" width="6" height="17" rx="3" fill="#fff" />
                  <circle cx="32" cy="47" r="3.5" fill="#fff" />
                </svg>
              ) : (
                <span className="size-20 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-950/60" aria-hidden>
                  <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
              )}

              <h2 className="text-lg font-bold text-white leading-snug">{title}</h2>
              <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">{description}</p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={dismiss}
                className="h-12 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-semibold cursor-pointer"
              >
                Later
              </button>
              <Link
                href="/support"
                onClick={() => setOpen(false)}
                className="h-12 rounded-full bg-red-600 hover:bg-red-500 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-950/50"
              >
                {primary}
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
