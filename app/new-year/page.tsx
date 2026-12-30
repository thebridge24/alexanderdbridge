import type { Metadata } from "next";
import { CountdownCard } from "@/app/components/newyear/CountdownCard";
import { Fireworks } from "@/app/components/newyear/Fireworks";
import { NEW_YEAR } from "@/lib/newYear/countdown";

export const metadata: Metadata = {
  title: `Countdown to ${NEW_YEAR} | Bridge Daily`,
  description: `Count down to ${NEW_YEAR} with Bridge Daily.`,
};

export default function NewYearPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-black px-5 pb-28 pt-24 text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-red-600/15 blur-[120px]" />
      <Fireworks />
      <div className="relative z-10 flex w-full justify-center">
        <CountdownCard />
      </div>
    </main>
  );
}
