import { motion } from "framer-motion";
import { tileItemVariants } from "../types/animations";

export function ChatTileSkeleton() {
    return (
        <motion.li
            aria-hidden="true"
            variants={tileItemVariants}
            className="flex items-center gap-2 p-3"
        >
            <div className="size-12 shrink-0 rounded-full border border-neutral-700 bg-neutral-800 animate-pulse" />

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <div className="h-3 w-32 max-w-[55%] rounded-full bg-neutral-800 animate-pulse" />
                    <div className="h-2.5 w-14 shrink-0 rounded-full bg-neutral-900 animate-pulse" />
                </div>

                <div className="flex items-center justify-between gap-2">
                    <div className="h-2.5 w-44 max-w-[75%] rounded-full bg-neutral-900 animate-pulse" />
                    <div className="size-5 shrink-0 rounded-full bg-neutral-800 animate-pulse" />
                </div>
            </div>
        </motion.li>
    );
}

export function GroupTileSkeleton() {
    return (
        <motion.div
            aria-hidden="true"
            variants={tileItemVariants}
            className="snap-start flex-none box-border w-[75vw] min-w-70 max-w-100 md:w-[32vw] md:max-w-87.5 xl:w-[24vw] xl:max-w-[320px] rounded-3xl p-5 bg-neutral-950 border border-neutral-900"
        >
            <div className="flex min-w-0 items-center">
                <div className="size-12 shrink-0 rounded-full border border-neutral-700 bg-neutral-800 animate-pulse" />
                <div className="mx-2 h-3.5 flex-1 max-w-40 rounded-full bg-neutral-800 animate-pulse" />
                <div className="ml-auto size-5 shrink-0 rounded-full bg-neutral-800 animate-pulse" />
            </div>

            <div className="my-3 h-2.5 w-full max-w-48 rounded-full bg-neutral-900 animate-pulse" />

            <div className="flex -space-x-2 overflow-hidden">
                <div className="size-7 shrink-0 rounded-full border border-neutral-700 bg-neutral-800 animate-pulse" />
                <div className="size-7 shrink-0 rounded-full border border-neutral-700 bg-neutral-800 animate-pulse" />
                <div className="size-7 shrink-0 rounded-full border border-neutral-700 bg-neutral-800 animate-pulse" />
                <div className="ml-3 h-3 w-14 self-center rounded-full bg-neutral-900 animate-pulse" />
            </div>
        </motion.div>
    );
}

export function SearchTileSkeleton() {
    return (
        <motion.div
            aria-hidden="true"
            variants={tileItemVariants}
            className="flex items-center gap-3 px-4 py-3"
        >
            <div className="size-10 shrink-0 rounded-full border border-neutral-700 bg-neutral-800 animate-pulse" />

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="h-3 w-32 max-w-[60%] rounded-full bg-neutral-800 animate-pulse" />
                <div className="h-2.5 w-44 max-w-[80%] rounded-full bg-neutral-900 animate-pulse" />
            </div>

            <div
                className="h-2.5 w-12 shrink-0 rounded-full bg-neutral-800 animate-pulse"
            />
        </motion.div>
    );
}
