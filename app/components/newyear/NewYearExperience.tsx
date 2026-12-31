"use client";

import Link from "next/link";
import { useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { NEW_YEAR, newYearStart } from "@/lib/newYear/countdown";
import { CountdownView } from "./CountdownView";
import { Fireworks } from "./Fireworks";
import { GoogleJoin } from "./GoogleJoin";
import { Skyline, Stars } from "./NightScene";
import { useNow } from "./useNow";
import { WishBar } from "./WishBar";
import { WishFeed } from "./WishFeed";
import { useWishes } from "./useWishes";
import { WorldView } from "./WorldView";

const TABS = [
  { id: "mine", label: "My midnight" },
  { id: "world", label: "Around the world" },
] as const;

type Tab = (typeof TABS)[number]["id"];

export function NewYearExperience() {
  const [tab, setTab] = useState<Tab>("mine");
  const now = useNow();
  const { wishes, send } = useWishes();
  const arrived = now !== null && now >= newYearStart();

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-[linear-gradient(to_bottom,#05030f_0%,#140a24_45%,#3a0a18_100%)] text-white">
      <Stars />
      <Fireworks intense={arrived} />
      <Skyline />

      <div className="relative z-10 flex w-full max-w-md flex-1 flex-col items-center px-5 pb-4 pt-5">
        <div className="flex w-full items-center justify-between">
          <Link href="/devotional" aria-label="Back to devotional" className="grid size-11 place-items-center rounded-full bg-white/10">
            <FiArrowLeft size={18} />
          </Link>
          <div role="tablist" className="flex rounded-full border border-white/15 bg-black/40 p-1 backdrop-blur-md">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold ${tab === item.id ? "bg-white text-black" : "text-neutral-300"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="size-11" />
        </div>

        {tab === "mine" && (
          <h1 className="mt-6 text-center">
            <span className="block font-serif text-3xl italic text-amber-100 drop-shadow-[0_0_12px_rgba(253,230,138,0.6)]">
              {arrived ? "Welcome to" : "Crossing over to"}
            </span>
            <span className="block bg-gradient-to-b from-white via-amber-100 to-amber-400 bg-clip-text text-[6.5rem] font-black leading-none tracking-tighter text-transparent drop-shadow-[0_0_35px_rgba(255,80,60,0.65)]">
              {NEW_YEAR}
            </span>
          </h1>
        )}

        <div className="mt-6 flex w-full justify-center">
          {now && (tab === "mine" ? <CountdownView now={now} /> : <WorldView now={now} />)}
        </div>

        <div className="mt-auto w-full pt-4">
          {tab === "mine" && <WishFeed wishes={wishes} />}
          <div className="mt-3">
            <GoogleJoin />
            <WishBar onSend={send} />
          </div>
        </div>
      </div>
    </main>
  );
}
