"use client";

import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { NEW_YEAR, newYearStart } from "@/lib/newYear/countdown";
import { CountdownView } from "./CountdownView";
import { Fireworks } from "./Fireworks";
import { GoogleJoin } from "./GoogleJoin";
import { LiveAudience } from "./LiveAudience";
import { Skyline, Stars } from "./NightScene";
import { useNow } from "./useNow";
import { WishBar } from "./WishBar";
import { WishFeed } from "./WishFeed";
import { useWishes } from "./useWishes";

export function NewYearExperience() {
  const now = useNow();
  const { wishes, send } = useWishes();
  const arrived = now !== null && now >= newYearStart();

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[linear-gradient(to_bottom,#05030f_0%,#140a24_45%,#3a0a18_100%)] text-white">
      <Stars />
      <Fireworks intense={arrived} />
      {/* Dims the scene so the text and wish cards on top read clearly */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/60" />
      <Skyline />

      <div className="relative z-10 flex w-full max-w-md flex-1 flex-col items-center px-5 pb-64 pt-5">
        <Link href="/devotional" aria-label="Back to devotional" className="grid size-11 place-items-center self-start rounded-full bg-white/10">
          <FiArrowLeft size={18} />
        </Link>

        <h1 className="mt-1 text-center">
          <span className="block font-serif text-3xl italic text-amber-100 drop-shadow-[0_0_12px_rgba(253,230,138,0.6)]">
            {arrived ? "Welcome to" : "Crossing over to"}
          </span>
          <span className="block bg-gradient-to-b from-white via-amber-100 to-amber-400 bg-clip-text text-[6.5rem] font-black leading-none tracking-tighter text-transparent drop-shadow-[0_0_35px_rgba(255,80,60,0.65)]">
            {NEW_YEAR}
          </span>
        </h1>

        <div className="mt-6 flex w-full justify-center">
          {now && <CountdownView now={now} />}
        </div>

        <div className="mt-5">
          <LiveAudience />
        </div>

        <div className="mt-auto w-full pt-3">
          <WishFeed wishes={wishes} />
        </div>
      </div>

      {/* Pinned to the bottom of the screen on a black fade, so the box is always in reach */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/95 to-transparent px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10">
        <div className="mx-auto w-full max-w-md">
          <GoogleJoin />
          <WishBar onSend={send} />
        </div>
      </div>
    </main>
  );
}
