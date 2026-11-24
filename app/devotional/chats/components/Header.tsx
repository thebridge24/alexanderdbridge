"use client";

import { useRouter } from "next/navigation";
import type { HeaderProps } from "../types/props";
import { LuSearch, LuChevronLeft } from "react-icons/lu";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";

export default function Header({ back, heading, onSearchClick }: HeaderProps) {
    const router = useRouter();

    return (
        <header className="flex items-center justify-between p-3 border-b border-white/10">
            {back && (
                <button
                    type="button"
                    aria-label="Go Back"
                    onClick={() => router.back()}
                    className="p-2.5 rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                    <LuChevronLeft size={22} />
                </button>
            )}

            <AppleTypewriterText text={heading} className="text-2xl" />

            <button
                type="button"
                onClick={onSearchClick}
                aria-label="Open search"
                className="size-10 cursor-pointer grid place-items-center border rounded-full border-neutral-800 text-neutral-300 hover:text-white transition-all"
            >
                <LuSearch size={16} />
            </button>
        </header>
    );
}
