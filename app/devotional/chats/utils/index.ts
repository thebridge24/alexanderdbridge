const CHAT_theme_KEY = "bridge_chat_theme_v1";

let chatThemePromise: Promise<string | null> | null = null;

function readBlobAsDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
            } else {
                reject(new Error("Chat theme did not produce a data URL."));
            }
        };
        reader.onerror = () => {
            reject(reader.error ?? new Error("Failed to read the chat theme."));
        };

        reader.readAsDataURL(blob);
    });
}

async function loadAndCacheChatTheme(): Promise<string | null> {
    let cachedImage: string | null = null;

    try {
        cachedImage = window.localStorage.getItem(CHAT_theme_KEY);
    } catch (error) {
        console.warn("Could not read the cached chat theme:", error);
    }

    if (cachedImage?.startsWith("data:image/png;base64,")) {
        return cachedImage;
    }

    if (cachedImage) {
        try {
            window.localStorage.removeItem(CHAT_theme_KEY);
        } catch (error) {
            console.warn("Could not remove the invalid chat theme cache:", error);
        }
    }

    try {
        const response = await fetch("/chat.png", { cache: "force-cache" });
        if (!response.ok) {
            throw new Error(`Chat theme request failed with status ${response.status}.`);
        }

        const blob = await response.blob();
        if (blob.type !== "image/png") {
            throw new Error(`Expected a PNG chat theme, received "${blob.type}".`);
        }

        const dataUrl = await readBlobAsDataUrl(blob);
        try {
            window.localStorage.setItem(CHAT_theme_KEY, dataUrl);
        } catch (error) {
            console.warn("Could not save the chat theme to local storage:", error);
        }

        return dataUrl;
    } catch (error) {
        console.error("Failed to load the chat theme:", error);
        return null;
    }
}

export function getChatTheme(): Promise<string | null> {
    if (typeof window === "undefined") {
        return Promise.resolve(null);
    }

    if (!chatThemePromise) {
        chatThemePromise = loadAndCacheChatTheme();
        void chatThemePromise.then((image) => {
            if (!image) chatThemePromise = null;
        });
    }

    return chatThemePromise;
}

// Utility function to format a Date object into a time string (e.g., "3:45 PM")
export function formatTime(date: Date) {
    return new Intl.DateTimeFormat("en", {
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}
