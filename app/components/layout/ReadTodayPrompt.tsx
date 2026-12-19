"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { shouldPromptToday, localDateKey } from "@/lib/nav/badges";

const PROMPT_KEY = "bridge-read-today-prompted";

/** Once a day, nudges a signed-in member who has not read today's devotional yet. */
export default function ReadTodayPrompt({
  signedIn,
  readToday,
  onDevotionalPage,
}: {
  signedIn: boolean;
  readToday: boolean | null;
  onDevotionalPage: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let promptedToday = false;
    try {
      promptedToday = localStorage.getItem(PROMPT_KEY) === localDateKey();
    } catch {}
    if (!shouldPromptToday({ signedIn, readToday, promptedToday, onDevotionalPage })) return;
    const timer = window.setTimeout(() => setOpen(true), 2500);
    return () => window.clearTimeout(timer);
  }, [signedIn, readToday, onDevotionalPage]);

  const close = () => {
    try {
      localStorage.setItem(PROMPT_KEY, localDateKey());
    } catch {}
    setOpen(false);
  };

  // Hides itself the moment they are on the devotional or have read it
  if (!open || onDevotionalPage || readToday) return null;

  return (
    <div
      className="fixed inset-0 z-[9999990] flex items-end sm:items-center justify-center bg-black/60 px-4 pb-24 sm:pb-0"
      onClick={close}
    >
      <div
        role="dialog"
        aria-label="Read today's devotional"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl border border-white/10 bg-neutral-900 p-6 text-center shadow-2xl"
      >
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-red-600/20">
          <span className="size-3 rounded-full bg-red-500" />
        </div>
        <h2 className="text-xl font-bold text-white">Today&apos;s devotional is waiting</h2>
        <p className="mt-2 text-sm text-neutral-400">
          You haven&apos;t read today&apos;s devotional yet. Take a few minutes with God and keep your streak alive.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={close}
            className="h-12 flex-1 rounded-full bg-neutral-800 text-sm font-semibold text-white"
          >
            Later
          </button>
          <button
            type="button"
            onClick={() => {
              close();
              router.push("/devotional");
            }}
            className="h-12 flex-[1.4] rounded-full bg-red-600 text-sm font-bold text-white"
          >
            Read now
          </button>
        </div>
      </div>
    </div>
  );
}
