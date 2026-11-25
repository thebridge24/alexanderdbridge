"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuSearch, LuRefreshCw, LuChevronLeft } from "react-icons/lu";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";

import type { HeaderProps } from "../types/props";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Header({
    back,
    heading,
    onSearchClick,
    onRefreshClick,
    isRefreshing = false,
}: HeaderProps) {
    const router = useRouter();
    const { scrollY } = useScroll();
    const [isStuck, setIsStuck] = useState(false);

    useMotionValueEvent(scrollY, "change", (latest) => {
        setIsStuck(latest > 8);
    });

    return (
        <motion.header
            initial={false}
            transition={{ damping: 28, type: "spring", stiffness: 220 }}
            className="sticky top-0 z-50 flex backdrop-blur-sm items-center justify-between border-b p-3 bg-black/82"
            animate={{
                borderColor: isStuck
                    ? "rgba(255, 255, 255, 0.12)"
                    : "rgba(255, 255, 255, 0.06)",
                boxShadow: isStuck
                    ? "0 12px 30px rgba(0, 0, 0, 0.45)"
                    : "0 0 0 rgba(0, 0, 0, 0)",
            }}
        >
            {back && (
                <button
                    type="button"
                    aria-label="Go Back"
                    onClick={() => router.back()}
                    className="p-2.5 mr-2 rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                    <LuChevronLeft size={22} />
                </button>
            )}

            <AppleTypewriterText text={heading} className="text-2xl flex-1" />

            <div className="flex items-center gap-2">
                {onRefreshClick && (
                    <button
                        type="button"
                        disabled={isRefreshing}
                        onClick={onRefreshClick}
                        aria-label="Refresh conversations"
                        className="size-10 cursor-pointer grid place-items-center border rounded-full border-neutral-800 text-neutral-300 hover:text-white transition-all disabled:cursor-wait"
                    >
                        <LuRefreshCw className={isRefreshing ? "animate-spin" : ""} />
                    </button>
                )}

                <button
                    type="button"
                    onClick={onSearchClick}
                    aria-label="Open search"
                    className="size-10 cursor-pointer grid place-items-center border rounded-full border-neutral-800 text-neutral-300 hover:text-white transition-all"
                >
                    <LuSearch />
                </button>
            </div>
        </motion.header>
    );
}
