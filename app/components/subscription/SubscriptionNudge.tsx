"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { shouldShowNudge, type SubscriptionState } from "@/lib/subscriptions/nudge";

const SHOW_AFTER_MS = 4000;

/** A bottom sheet that slides up now and then, asking non-members to subscribe and reminding expired members to renew. */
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

        const storageKey = `bridge-nudge-${current}`;
        let lastShownAt: number | null = null;
        try {
          const raw = localStorage.getItem(storageKey);
          lastShownAt = raw ? Number(raw) : null;
        } catch {
          /* storage blocked: treat as never shown */
        }

        const show = shouldShowNudge({
          state: current,
          lastShownAt,
          now: Date.now(),
          random: Math.random(),
        });
        if (!show) return;

        timer = setTimeout(() => {
          if (cancelled) return;
          setOpen(true);
          try {
            localStorage.setItem(storageKey, String(Date.now()));
          } catch {
            /* ignore */
          }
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
  const title = expired ? "Your Bridge Daily badge has expired" : "Get verified on Bridge Daily";
  const body = expired
    ? "Renew your membership to keep your verified badge and keep supporting the work."
    : "Show a verified badge beside your name and help keep the devotional free and running.";
  const primary = expired ? "Renew now" : "See plans";
  const secondary = expired ? "Later" : "Not now";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label={title}
          className="fixed inset-x-0 bottom-0 z-[9999998] flex justify-center p-3 pointer-events-none"
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
        >
          <div className="pointer-events-auto w-full max-w-md rounded-3xl bg-neutral-950 border border-white/10 shadow-2xl p-6 space-y-4 relative">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-3 right-3 size-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              ×
            </button>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center size-6 rounded-full text-white text-xs font-bold ${
                  expired ? "bg-amber-500" : "bg-emerald-500"
                }`}
              >
                {expired ? "!" : "✓"}
              </span>
              <h2 className="text-base font-bold text-white pr-8">{title}</h2>
            </div>

            <p className="text-sm text-neutral-300 leading-relaxed">{body}</p>

            {!expired && (
              <ul className="text-sm text-neutral-300 space-y-1.5 list-disc pl-5">
                <li>A verified badge beside your name</li>
                <li>Your support keeps the devotional free</li>
                <li>Plans from ₦500 a month</li>
              </ul>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-11 rounded-full bg-white/10 text-white text-sm font-semibold hover:bg-white/15 cursor-pointer"
              >
                {secondary}
              </button>
              <Link
                href="/support"
                onClick={() => setOpen(false)}
                className="h-11 rounded-full bg-red-600 hover:bg-red-500 text-white text-sm font-bold flex items-center justify-center shadow-lg shadow-red-950/50"
              >
                {primary}
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
