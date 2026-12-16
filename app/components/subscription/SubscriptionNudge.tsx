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

  if (!state || state === "active") return null;

  const expired = state === "expired";
  const label = expired ? "Your Bridge Daily badge has expired" : "Get verified on Bridge Daily";
  const title = expired ? "Badge expired" : "Get verified";
  const sub = expired ? "Renew to keep your badge" : "Join our supporters";
  const primary = expired ? "Renew" : "See plans";
  const dismissLabel = expired ? "Later" : "Not now";

  // Tapping Later, Not now or the close button snoozes the pill for several days
  const dismiss = () => {
    setOpen(false);
    writeTime(`bridge-nudge-dismissed-${state}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label={label}
          className="fixed inset-x-0 bottom-24 z-[9999998] flex justify-center px-3 pointer-events-none"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
        >
          <div className="pointer-events-auto w-full max-w-sm rounded-full bg-neutral-950/95 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/60 pl-3 pr-2 py-2 flex items-center gap-3">
            <span
              aria-hidden
              className={`shrink-0 inline-flex items-center justify-center size-9 rounded-full text-white text-sm font-bold ${
                expired ? "bg-amber-500" : "bg-emerald-500"
              }`}
            >
              {expired ? "!" : "✓"}
            </span>

            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-xs font-bold text-white truncate">{title}</p>
              <p className="text-[11px] text-neutral-400 truncate">{sub}</p>
            </div>

            <Link
              href="/support"
              onClick={() => setOpen(false)}
              className="shrink-0 h-9 px-4 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center shadow-lg shadow-red-950/50"
            >
              {primary}
            </Link>

            <button
              type="button"
              onClick={dismiss}
              aria-label={dismissLabel}
              title={dismissLabel}
              className="shrink-0 size-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
