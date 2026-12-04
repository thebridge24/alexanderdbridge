"use client";

import { useEffect } from "react";
import type { DrawerProps } from "../types/props";
import { motion, AnimatePresence } from "framer-motion";

export default function Drawer({
    isOpen,
    onClose,
    children,
    className = "",
    position = "right",
    ariaLabel = "side panel",
}: DrawerProps) {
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

    const slideDirection = position === "right" ? "100%" : "-100%";

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        onClick={onClose}
                        exit={{ opacity: 0 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-100 bg-black/70 backdrop-blur-sm"
                    />

                    <motion.aside
                        role="dialog"
                        aria-modal="true"
                        animate={{ x: 0 }}
                        aria-label={ariaLabel}
                        exit={{ x: slideDirection }}
                        initial={{ x: slideDirection }}
                        transition={{ damping: 32, type: "spring", stiffness: 320 }}
                        className={`
                            ${position === "left" ? "left-0 border-r" : "right-0 border-l"}
                            z-99999 flex flex-col justify-between shadow-2xl outline-none 
                            fixed top-0 h-dvh max-h-dvh min-h-0 overflow-hidden 
                            w-full max-w-md bg-black border-neutral-800
                            ${className}
                        `}
                    >
                        {children}
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}
