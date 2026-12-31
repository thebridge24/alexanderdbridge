"use client";

import { AnimatePresence, motion } from "framer-motion";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";
import type { Wish } from "@/lib/newYear/wishes";

const VISIBLE = 6;

/** Wishes rise from the bottom and fade out at the top, like comments on a live video. */
export function WishFeed({ wishes }: { wishes: Wish[] }) {
  return (
    <ul
      aria-live="polite"
      aria-label="Live wishes"
      className="flex h-52 w-full flex-col items-start justify-end gap-2 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_40%)]"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {wishes.slice(-VISIBLE).map((wish) => (
          <motion.li
            key={wish.id}
            layout
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30 }}
            className="flex max-w-[85%] shrink-0 items-start gap-2 rounded-2xl bg-black/55 py-2 pl-2 pr-3 backdrop-blur-md"
          >
            {wish.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- avatars come from many hosts
              <img src={wish.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-7 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-red-600 text-xs font-bold">
                {wish.name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-[11px] font-bold text-amber-200">
                {wish.name}
                {wish.tier && <VerifiedBadge tier={wish.tier} size="xs" />}
              </span>
              <span className="block break-words text-sm leading-snug text-white">{wish.body}</span>
            </span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
