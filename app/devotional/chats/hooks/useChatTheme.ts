"use client";

import { useEffect, useState } from "react";
import { getChatTheme } from "../utils/theme";

export default function useChatTheme() {
    const [theme, setTheme] = useState("/chat.png");

    useEffect(() => {
        let isCurrent = true;

        void getChatTheme().then((image) => {
            if (isCurrent && image) setTheme(image);
        });

        return () => {
            isCurrent = false;
        };
    }, []);

    return theme;
}
