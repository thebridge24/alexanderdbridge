"use client";

import { motion } from "framer-motion";
import { useLayoutEffect, useRef } from "react";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";
import type { Wish } from "@/lib/newYear/wishes";

/** How close to the bottom still counts as following the newest wishes. */
const FOLLOW_WITHIN_PX = 80;

/** Wishes rise from the bottom like comments on a live video, and can be scrolled back through. */
export function WishFeed({ wishes }: { wishes: Wish[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const isFollowing = useRef(true);

  // Follow new wishes, unless the reader has scrolled up to read older ones
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller && isFollowing.current) scroller.scrollTop = scroller.scrollHeight;
  }, [wishes]);

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    isFollowing.current = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < FOLLOW_WITHIN_PX;
  };

  return (
    <div
      ref={scrollerRef}
      onScroll={handleScroll}
      className="h-44 w-full overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,transparent,black_20%)] [scrollbar-width:none]"
    >
      {/* min-h-full with justify-end keeps a few wishes at the bottom and still lets many scroll */}
      <ul aria-live="polite" aria-label="Live wishes" className="flex min-h-full flex-col items-start justify-end gap-2 pt-10">
        {wishes.map((wish) => (
          <motion.li
            key={wish.id}
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="flex max-w-[85%] shrink-0 items-start gap-2 rounded-2xl border border-white/10 bg-white/10 py-2 pl-2 pr-3 shadow-lg shadow-black/40 backdrop-blur-xl"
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
    </ul>
    </div>
  );
}
