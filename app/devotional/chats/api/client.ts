import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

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

    return {
        accessToken: session.access_token,
        userId: session.user.id,
    };
}

export async function requestChatApi(
    path: string,
    accessToken: string,
    signal: AbortSignal,
): Promise<unknown> {
    const response = await fetch(`/api/chat${path}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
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
        !("data" in payload)
    ) {
        throw new Error(
            isRecord(payload) && typeof payload.message === "string"
                ? payload.message
                : "The chat service returned an unexpected response.",
        );
    }

    return payload.data;
}
