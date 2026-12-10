import { requestChatApi } from "./client";
import type {
    ChatApiMessage,
    ChatMessagePage,
} from "../types/api";
import {
    isRecord,
    isChatReadReceipt,
    isChatUserPreview,
} from "./validation";

export function isChatApiMessage(value: unknown): value is ChatApiMessage {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.conversationId === "string" &&
        typeof value.senderId === "string" &&
        typeof value.body === "string" &&
        typeof value.createdAt === "string" &&
        Number.isFinite(Date.parse(value.createdAt)) &&
        (typeof value.editedAt === "string" || value.editedAt === null) &&
        typeof value.isDeleted === "boolean" &&
        isChatReadReceipt(value) &&
        isChatUserPreview(value.sender)
    );
}

function isChatMessagePage(value: unknown): value is ChatMessagePage {
    return (
        isRecord(value) &&
        Array.isArray(value.items) &&
        value.items.every(isChatApiMessage) &&
        (typeof value.nextCursor === "string" || value.nextCursor === null)
    );
}

export async function fetchConversationMessages(
    conversationId: string,
    accessToken: string,
    signal: AbortSignal,
    cursor?: string,
): Promise<ChatMessagePage> {
    const query = new URLSearchParams({ limit: "50" });
    if (cursor) query.set("before", cursor);
    const data = await requestChatApi(
        `/conversations/${encodeURIComponent(conversationId)}/messages?${query}`,
        accessToken,
        signal,
    );

    if (!isChatMessagePage(data)) {
        throw new Error("The chat service returned an invalid message list.");
    }

    return data;
}

export async function sendConversationMessage(
    conversationId: string,
    body: string,
    accessToken: string,
    signal: AbortSignal,
): Promise<ChatApiMessage> {
    const data = await requestChatApi(
        `/conversations/${encodeURIComponent(conversationId)}/messages`,
        accessToken,
        signal,
        { method: "POST", body: { body } },
    );

    if (!isChatApiMessage(data)) {
        throw new Error("The chat service returned an invalid sent message.");
    }

    return data;
}
