"use client";

import { useEffect } from "react";

/** Stops the page behind a full-screen view (like a chat room) from scrolling while it is mounted. */
export function useLockPageScroll() {
    useEffect(() => {
        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;

        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";

        return () => {
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
        };
    }, []);
}
