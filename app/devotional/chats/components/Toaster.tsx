"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    LuX,
    LuInfo,
    LuCheck,
    LuRefreshCw,
    LuCircleAlert,
} from "react-icons/lu";

import type { ToasterProps } from "../types/props";
import type { ToastItem, ToastVariant } from "../types/types";

const variantStyles: Record<
    ToastVariant,
    { border: string; badgeBg: string; iconColor: string }
> = {
    info: {
        border: "border-neutral-800",
        badgeBg: "bg-neutral-900",
        iconColor: "text-neutral-300",
    },
    success: {
        border: "border-emerald-900/60",
        badgeBg: "bg-emerald-950/70",
        iconColor: "text-emerald-400",
    },
    error: {
        border: "border-rose-900/70",
        badgeBg: "bg-[#800020]/30",
        iconColor: "text-rose-400",
    },
    loading: {
        border: "border-neutral-800",
        badgeBg: "bg-neutral-900",
        iconColor: "text-neutral-400",
    },
};

function ToastRow({
    toast,
    onDismiss,
}: {
    toast: ToastItem;
    onDismiss: (id: string) => void;
}) {
    const variant = toast.variant ?? "info";
    const style = variantStyles[variant];
    const duration = toast.duration ?? (variant === "error" ? 5000 : 3000);

    useEffect(() => {
        if (variant === "loading" || duration <= 0) return;

        const timer = setTimeout(() => onDismiss(toast.id), duration);
        return () => clearTimeout(timer);
    }, [duration, onDismiss, toast.id, variant]);

    const icon =
        variant === "loading" ? (
            <LuRefreshCw size={15} className={`animate-spin ${style.iconColor}`} />
        ) : variant === "error" ? (
            <LuCircleAlert size={16} className={style.iconColor} />
        ) : variant === "success" ? (
            <LuCheck size={16} className={style.iconColor} />
        ) : (
            <LuInfo size={16} className={style.iconColor} />
        );

    return (
        <motion.div
            layout
            role={variant === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`
                pointer-events-auto flex w-full max-w-md items-start gap-3
                rounded-2xl border ${style.border} bg-neutral-950/95 px-3.5 py-3
                text-left text-white shadow-2xl backdrop-blur-md
            `}
        >
            <span
                className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${style.badgeBg}`}
            >
                {icon}
            </span>

            <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-neutral-100">{toast.title}</p>
                {toast.description && (
                    <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-400">
                        {toast.description}
                    </p>
                )}
                {toast.onRetry && (
                    <button
                        type="button"
                        onClick={() => {
                            toast.onRetry?.();
                            onDismiss(toast.id);
                        }}
                        className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full border border-neutral-700 px-3 py-1 text-[10px] font-semibold text-neutral-200 transition-colors hover:bg-neutral-900"
                    >
                        <LuRefreshCw size={11} />
                        Try again
                    </button>
                )}
            </div>

            {variant !== "loading" && (
                <button
                    type="button"
                    aria-label="Dismiss notification"
                    onClick={() => onDismiss(toast.id)}
                    className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-900 hover:text-neutral-200"
                >
                    <LuX size={14} />
                </button>
            )}
        </motion.div>
    );
}

export default function Toaster({ toasts, onDismiss }: ToasterProps) {
    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 top-18 z-100000 flex flex-col items-center gap-2 px-4"
        >
            <AnimatePresence mode="popLayout">
                {toasts.map((toast) => (
                    <ToastRow key={toast.id} toast={toast} onDismiss={onDismiss} />
                ))}
            </AnimatePresence>
        </div>
    );
}
