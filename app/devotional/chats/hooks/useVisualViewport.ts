"use client";

import { useEffect, useState } from "react";

export function useVisualViewport() {
    const [style, setStyle] = useState<{ height: string; top: string }>({
        height: "100dvh",
        top: "0px",
    });

    useEffect(() => {
        const vv = window.visualViewport;
        if (!vv) return;

        let rafId = 0;

        const update = () => {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                setStyle({
                    height: `${vv.height}px`,
                    top: `${vv.offsetTop}px`,
                });
            });
        };

        update();

        vv.addEventListener("resize", update);
        vv.addEventListener("scroll", update);

        return () => {
            cancelAnimationFrame(rafId);
            vv.removeEventListener("resize", update);
            vv.removeEventListener("scroll", update);
        };
    }, []);

    return style;
}
