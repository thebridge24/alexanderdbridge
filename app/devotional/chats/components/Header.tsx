"use client";

import { useRouter } from "next/navigation";
import type { HeaderProps } from "../types/props";
import { LuSearch, LuChevronLeft, LuRefreshCw } from "react-icons/lu";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Header({
    back,
    heading,
    onSearchClick,
    onRefreshClick,
    isRefreshing = false,
}: HeaderProps) {
    const router = useRouter();

    return (
        <header className="flex items-center justify-between p-3 border-b border-white/10">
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
                        <LuRefreshCw size={15} className={isRefreshing ? "animate-spin" : ""} />
                    </button>
                )}
                <button
                    type="button"
                    onClick={onSearchClick}
                    aria-label="Open search"
                    className="size-10 cursor-pointer grid place-items-center border rounded-full border-neutral-800 text-neutral-300 hover:text-white transition-all"
                >
                    <LuSearch size={16} />
                </button>
            </div>
        </header>
    );
}
