"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuSearch, LuRefreshCw, LuChevronLeft } from "react-icons/lu";
import {
    motion,
    useScroll,
    useMotionValueEvent,
} from "framer-motion";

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
            animate={{
                paddingTop: isStuck ? 8 : 12,
                paddingBottom: isStuck ? 8 : 12,
                backgroundColor: isStuck ? "#101014" : "#09090b",
                boxShadow: isStuck
                    ? "0 12px 28px rgba(0,0,0,0.4), 0 3px 14px rgba(128,0,32,0.12)"
                    : "0 0 0 rgba(0,0,0,0)",
                borderColor: isStuck
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(255,255,255,0.06)",
            }}
            transition={{
                type: "spring",
                stiffness: 280,
                damping: 30,
            }}
            className="sticky top-0 z-50 flex items-center justify-between border-b p-3"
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

            <AppleTypewriterText
                text={heading}
                className="text-2xl flex-1"
            />

            <div className="flex items-center gap-2">
                {onRefreshClick && (
                    <button
                        type="button"
                        disabled={isRefreshing}
                        onClick={onRefreshClick}
                        aria-label="Refresh conversations"
                        className="size-10 cursor-pointer grid place-items-center border rounded-full border-neutral-800 text-neutral-300 hover:text-white transition-all disabled:cursor-wait"
                    >
                        <LuRefreshCw
                            size={15}
                            className={isRefreshing ? "animate-spin" : ""}
                        />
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

            {/* Animated Bottom Accent */}
            <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                    opacity: isStuck ? 1 : 0,
                    scaleX: isStuck ? 1 : 0.3,
                }}
                transition={{
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute bottom-0 left-0 right-0 h-px origin-center bg-linear-to-r from-transparent via-[#800020] to-transparent"
            />
        </motion.header>
    );
}