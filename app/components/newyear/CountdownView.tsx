import Link from "next/link";
import { getCountdownParts, getYearProgress, NEW_YEAR, newYearStart } from "@/lib/newYear/countdown";

/** The visitor's own countdown, and the greeting once their midnight has passed. */
export function CountdownView({ now }: { now: Date }) {
  const parts = getCountdownParts(now, newYearStart());

  if (parts.done) {
    return (
      <div className="text-center">
        <p className="text-2xl font-black text-white">Happy New Year!</p>
        <p className="mt-2 text-sm text-neutral-300">Start {NEW_YEAR} with God&apos;s Word.</p>
        <Link
          href={`/devotional/${NEW_YEAR}-01-01`}
          className="mt-5 inline-flex rounded-full bg-amber-200 px-8 py-4 text-sm font-bold text-black shadow-[0_0_30px_rgba(253,230,138,0.45)]"
        >
          Read 1 January
        </Link>
      </div>
    );
  }

  const units = [
    { label: "Days", value: parts.days },
    { label: "Hours", value: parts.hours },
    { label: "Mins", value: parts.minutes },
    { label: "Secs", value: parts.seconds },
  ].filter((unit) => unit.label !== "Days" || unit.value > 0);
  const progress = getYearProgress(now);

  return (
    <div className="w-full text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-300">Time until {NEW_YEAR}</p>

      <div role="timer" className="mt-4 flex justify-center gap-2">
        {units.map((unit) => (
          <div key={unit.label} className="w-20 rounded-2xl border border-white/15 bg-white/10 py-3 backdrop-blur-md">
            <span className="block text-4xl font-black tabular-nums text-white">
              {String(unit.value).padStart(2, "0")}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">{unit.label}</span>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-5 h-1.5 w-64 overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-gradient-to-r from-red-600 to-amber-200 shadow-[0_0_10px_#fde68a]"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-neutral-400">{progress}% of {NEW_YEAR - 1} complete</p>
    </div>
  );
}
