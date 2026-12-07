import { requestChatApi } from "./client";
import type {
    ChatApiMessage,
    ChatMessagePage,
    ChatUserPreview,
} from "../types/api";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isUserPreview(value: unknown): value is ChatUserPreview {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.displayName === "string" &&
        (typeof value.avatarUrl === "string" || value.avatarUrl === null)
    );
}

function isChatApiMessage(value: unknown): value is ChatApiMessage {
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
        isUserPreview(value.sender)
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
): Promise<ChatMessagePage> {
    const data = await requestChatApi(
        `/conversations/${encodeURIComponent(conversationId)}/messages`,
        accessToken,
        signal,
    );

    if (!isChatMessagePage(data)) {
        throw new Error("The chat service returned an invalid message list.");
    }

    return data;
}
