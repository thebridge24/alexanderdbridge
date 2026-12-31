import { CITIES, msUntilNewYearIn } from "@/lib/newYear/cities";
import { NEW_YEAR } from "@/lib/newYear/countdown";

const pad = (value: number) => String(value).padStart(2, "0");

function formatRemaining(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
}

/** How long each city has left, so readers can see who gets there first. */
export function WorldView({ now }: { now: Date }) {
  return (
    <ul className="w-full divide-y divide-white/10 rounded-3xl border border-white/15 bg-black/60 px-5 backdrop-blur-md">
      {CITIES.map((city) => {
        const ms = msUntilNewYearIn(city.timeZone, now);
        return (
          <li key={city.name} className="flex items-center justify-between py-3 text-sm">
            <span className="font-semibold text-white">{city.name}</span>
            {ms === 0 ? (
              <span className="font-bold text-amber-200">Already {NEW_YEAR} 🎉</span>
            ) : (
              <span className="tabular-nums text-neutral-300">{formatRemaining(ms)}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
