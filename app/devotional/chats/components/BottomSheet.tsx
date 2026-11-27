"use client";

import { useEffect } from "react";
import type { BottomSheetProps } from "../types/props";
import { motion, AnimatePresence, useDragControls } from "framer-motion";

export default function BottomSheet({
    title,
    isOpen,
    onClose,
    children,
    subtitle,
    className = "",
}: BottomSheetProps) {
    const dragControls = useDragControls();

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.stopPropagation();
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown, true);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown, true);
        };
    }, [isOpen, onClose]);

    const handleDragEnd = (
        _: MouseEvent | TouchEvent | PointerEvent,
        info: { offset: { y: number }; velocity: { y: number } },
    ) => {
        if (info.offset.y > 120 || info.velocity.y > 700) {
            onClose();
        }
    };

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
                        drag="y"
                        role="dialog"
                        tabIndex={-1}
                        aria-modal="true"
                        animate={{ y: 0 }}
                        aria-label={title}
                        exit={{ y: "100%" }}
                        dragListener={false}
                        dragMomentum={false}
                        initial={{ y: "100%" }}
                        onDragEnd={handleDragEnd}
                        dragControls={dragControls}
                        dragElastic={{ top: 0, bottom: 0.6 }}
                        dragConstraints={{ top: 0, bottom: 0 }}
                        transition={{ damping: 32, type: "spring", stiffness: 320 }}
                        className={`
                            flex flex-col w-full overflow-hidden rounded-t-2xl border-t border-neutral-800
                            fixed bottom-0 inset-x-0 z-99999 shadow-2xl mx-auto max-w-md max-h-[90dvh]
                            text-white bg-neutral-950 pb-[env(safe-area-inset-bottom)] ${className}
                        `}
                    >
                        <div
                            onPointerDown={(event) => dragControls.start(event)}
                            className="shrink-0 flex justify-center py-3 cursor-grab active:cursor-grabbing touch-none"
                        >
                            <span className="h-1 w-10 rounded-full bg-neutral-700 transition-colors hover:bg-neutral-500" />
                        </div>

                        {(title || subtitle) && (
                            <header className="shrink-0 grid place-items-center px-4 pt-2 pb-4">
                                {title && (
                                    <h2 className="text-xl font-semibold tracking-tight">
                                        {title}
                                    </h2>
                                )}

                                {subtitle && (
                                    <p className="mt-0.5 text-xs text-neutral-400">
                                        {subtitle}
                                    </p>
                                )}
                            </header>
                        )}

                        {children}
                    </motion.section>
                </>
            )}
        </AnimatePresence>
    );
}
