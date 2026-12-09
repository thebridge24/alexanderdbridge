import { isRecord } from "./validation";
import type { Person } from "../types/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export async function getChatSession() {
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

    return {
        accessToken: session.access_token,
        userId: session.user.id,
        currentUser: { id: session.user.id, name, avatar } satisfies Person,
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
