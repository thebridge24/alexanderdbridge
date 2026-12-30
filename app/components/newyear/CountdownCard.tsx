"use client";

import Link from "next/link";
import { getCountdownParts, getYearProgress, NEW_YEAR, newYearStart } from "@/lib/newYear/countdown";
import { useNow } from "./useNow";

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-mono text-5xl font-black tabular-nums text-amber-100 drop-shadow-[0_0_18px_rgba(253,230,138,0.45)] sm:text-6xl">
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">{label}</span>
    </div>
  );
}

/** Live countdown to 1 January, with a bar showing how much of the year has passed. */
export function CountdownCard() {
  const now = useNow();
  const parts = getCountdownParts(now, newYearStart());
  const progress = getYearProgress(now);
  const title = `Countdown to ${NEW_YEAR}`;

  return (
    <section
      aria-label={title}
      className="w-full max-w-md rounded-3xl border border-white/15 bg-black/55 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8"
    >
      {parts.done ? (
        <>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500">It is here</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Happy New Year</h1>
          <p className="mt-3 text-sm text-neutral-300">
            Welcome to {NEW_YEAR}. Start the year with today&apos;s devotional.
          </p>
          <Link
            href={`/devotional/${NEW_YEAR}-01-01`}
            className="mt-6 inline-flex cursor-pointer rounded-full bg-red-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-red-950/50 transition-colors hover:bg-red-500"
          >
            Read 1 January
          </Link>
        </>
      ) : (
        <>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-neutral-300">{title}</p>

          <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-4">
            <Unit value={parts.days} label="Days" />
            <Unit value={parts.hours} label="Hours" />
            <Unit value={parts.minutes} label="Minutes" />
            <Unit value={parts.seconds} label="Seconds" />
          </div>

          <div className="mt-7">
            <div
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Share of the year passed"
              className="h-2 w-full overflow-hidden rounded-full bg-neutral-800"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-600 via-red-500 to-amber-200 transition-[width] duration-1000 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-neutral-400">{progress}% of {NEW_YEAR - 1} loaded · {NEW_YEAR} incoming</p>
          </div>

          <p className="mt-6 text-sm text-neutral-300">
            A new year is a fresh chance to sit with God&apos;s Word every day.
          </p>
        </>
      )}
    </section>
  );
}
