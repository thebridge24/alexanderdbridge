"use client";

import { useEffect } from "react";
import type { BottomSheetProps } from "../types/props";
import { motion, AnimatePresence } from "framer-motion";

export default function BottomSheet({
    isOpen,
    onClose,
    children,
    className = "",
    ariaLabel = "bottom sheet",
}: BottomSheetProps) {
    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        onClick={onClose}
                        aria-hidden="true"
                        exit={{ opacity: 0 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-100 bg-black/70 backdrop-blur-sm"
                    />

                    <motion.section
                        role="dialog"
                        tabIndex={-1}
                        aria-modal="true"
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        aria-label={ariaLabel}
                        initial={{ y: "100%" }}
                        transition={{ damping: 32, type: "spring", stiffness: 320 }}
                        className={`
                            fixed bottom-0 inset-x-0 z-101 mx-auto flex max-h-[90dvh] w-full flex-col
                            shadow-2xl overflow-hidden rounded-t-2xl border-t border-neutral-800
                            bg-neutral-950 pb-[env(safe-area-inset-bottom)] ${className}
                        `}
                    >
                        <div className="shrink-0 flex justify-center py-3">
                            <span className="h-1 w-10 rounded-full bg-neutral-700" />
                        </div>

                        {children}
                    </motion.section>
                </>
            )}
        </AnimatePresence>
    );
}
