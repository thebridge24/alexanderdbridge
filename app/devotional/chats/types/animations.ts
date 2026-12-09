import type { Variants } from "framer-motion";

export const tileListVariants: Variants = {
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: 0.05,
            staggerChildren: 0.05,
        },
    },
};

export const tileItemVariants: Variants = {
    hidden: {
        y: 12,
        opacity: 0,
    },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            duration: 0.3,
            ease: "easeOut",
        },
    },
};

export const messageListVariants: Variants = {
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 },
    },
};

export const messageBubbleVariants: Variants = {
    hidden: {
        y: 8,
        opacity: 0,
        scale: 0.98,
    },
    visible: {
        y: 0,
        scale: 1,
        opacity: 1,
        transition: {
            duration: 0.22,
            ease: "easeOut",
        },
    },
};
