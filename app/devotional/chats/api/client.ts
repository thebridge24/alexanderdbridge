import { isRecord } from "./validation";
import type { Person } from "../types/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface ChatSession {
    accessToken: string;
    userId: string;
    currentUser: Person;
}

let cachedSession: {
    value: ChatSession;
    expiresAt: number;
} | null = null;
let sessionPromise: Promise<ChatSession & { expiresAt: number }> | null =
    null;

export async function getChatSession() {
    if (cachedSession && cachedSession.expiresAt > Date.now()) {
        return cachedSession.value;
    }
    if (sessionPromise) return sessionPromise;

    sessionPromise = loadChatSession();
    try {
        const session = await sessionPromise;
        cachedSession = {
            value: session,
            expiresAt: Math.min(
                Date.now() + 30_000,
                session.expiresAt,
            ),
        };
        return session;
    } finally {
        sessionPromise = null;
    }
}

async function loadChatSession(): Promise<ChatSession & { expiresAt: number }> {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
        throw new Error("Chat authentication is not configured.");
    }

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;

    const session = data.session;
    if (!session?.access_token || !session.user.id) {
        throw new Error("Sign in to access your chats.");
    }

    const metadata = session.user.user_metadata;
    const name =
        (typeof metadata.full_name === "string" && metadata.full_name.trim()) ||
        (typeof metadata.name === "string" && metadata.name.trim()) ||
        session.user.email?.split("@")[0] ||
        "You";
    const avatar =
        (typeof metadata.avatar_url === "string" && metadata.avatar_url.trim()) ||
        (typeof metadata.picture === "string" && metadata.picture.trim()) ||
        undefined;

    const expiresAt =
        typeof session.expires_at === "number"
            ? session.expires_at * 1000 - 60_000
            : Date.now() + 30_000;

    return {
        accessToken: session.access_token,
        userId: session.user.id,
        currentUser: { id: session.user.id, name, avatar } satisfies Person,
        expiresAt,
    };
}

export async function requestChatApi(
    path: string,
    accessToken: string,
    signal: AbortSignal,
    options: {
        method?: "POST" | "PATCH" | "DELETE";
        body?: unknown;
        allowMissingData?: boolean;
    } = {},
): Promise<unknown> {
    const isFormData =
        typeof FormData !== "undefined" && options.body instanceof FormData;
    const body =
        options.body === undefined
            ? undefined
            : typeof FormData !== "undefined" &&
                options.body instanceof FormData
                ? options.body
                : JSON.stringify(options.body);
    const response = await fetch(`/api/chat${path}`, {
        method: options.method,
        headers: {
            Authorization: `Bearer ${accessToken}`,
            ...(options.body === undefined || isFormData
                ? {}
                : { "Content-Type": "application/json" }),
        },
        body,
        signal,
        cache: "no-store",
    });

    let payload: unknown;
    try {
        payload = await response.json();
    } catch {
        throw new Error("The chat service returned an invalid response.");
    }

    if (!response.ok) {
        const message =
            isRecord(payload) && typeof payload.message === "string"
                ? payload.message
                : "The chat request failed.";
        throw new Error(message);
    }

    if (
        !isRecord(payload) ||
        payload.success !== true ||
        (!("data" in payload) && !options.allowMissingData)
    ) {
        throw new Error(
            isRecord(payload) && typeof payload.message === "string"
                ? payload.message
                : "The chat service returned an unexpected response.",
        );
    }

    return "data" in payload ? payload.data : undefined;
}
