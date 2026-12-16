import { requestChatApi } from "./client";
import {
    isRecord,
    isChatReadReceipt,
    isChatUserPreview,
} from "./validation";
import type {
    ChatLastMessage,
    ChatConversationSummary,
    StartConversationResult,
    GroupConversationSummary,
    DirectConversationSummary,
} from "../types/api";

function isLastMessage(value: unknown): value is ChatLastMessage | null {
    return (
        value === null ||
        (isRecord(value) &&
            typeof value.id === "string" &&
            typeof value.body === "string" &&
            typeof value.senderId === "string" &&
            typeof value.createdAt === "string" &&
            Number.isFinite(Date.parse(value.createdAt)) &&
            isChatReadReceipt(value))
    );
}

function hasSummaryBase(value: Record<string, unknown>) {
    return (
        typeof value.id === "string" &&
        typeof value.createdAt === "string" &&
        Number.isFinite(Date.parse(value.createdAt)) &&
        typeof value.updatedAt === "string" &&
        Number.isFinite(Date.parse(value.updatedAt)) &&
        typeof value.unreadCount === "number" &&
        Number.isInteger(value.unreadCount) &&
        value.unreadCount >= 0 &&
        isLastMessage(value.lastMessage)
    );
}

function isGroupSummary(
    value: Record<string, unknown>,
): value is Record<string, unknown> & GroupConversationSummary {
    if (
        value.type !== "group" ||
        !hasSummaryBase(value) ||
        typeof value.name !== "string" ||
        !(typeof value.avatarUrl === "string" || value.avatarUrl === null) ||
        typeof value.participantCount !== "number" ||
        !Number.isInteger(value.participantCount) || value.participantCount < 1 ||
        (value.visibility !== "private" && value.visibility !== "public")
    ) {
        return false;
    }

    if (value.participants !== undefined) {
        return (
            Array.isArray(value.participants) &&
            value.participants.every(isChatUserPreview)
        );
    }

    return true;
}

function isDirectSummary(
    value: Record<string, unknown>,
): value is Record<string, unknown> & DirectConversationSummary {
    return (
        value.type === "direct" &&
        hasSummaryBase(value) &&
        isChatUserPreview(value.otherParticipant)
    );
}

export function isChatConversationSummary(
    value: unknown,
): value is ChatConversationSummary {
    return (
        isRecord(value) &&
        (isDirectSummary(value) || isGroupSummary(value))
    );
}

function isConversationList(
    value: unknown,
): value is ChatConversationSummary[] {
    return Array.isArray(value) && value.every(isChatConversationSummary);
}

export async function fetchConversations(
    accessToken: string,
    signal: AbortSignal,
): Promise<ChatConversationSummary[]> {
    const data = await requestChatApi(
        "/conversations",
        accessToken,
        signal,
    );

    if (!isConversationList(data)) {
        throw new Error("The chat service returned an invalid conversation list.");
    }

    return data;
}

export async function startConversation(
    targetUserId: string,
    openingLine: string | undefined,
    accessToken: string,
    signal: AbortSignal,
): Promise<StartConversationResult> {
    const data = await requestChatApi(
        "/conversations/start",
        accessToken,
        signal,
        {
            method: "POST",
            body: {
                targetUserId,
                ...(openingLine ? { openingLine } : {}),
            },
        },
    );

    if (
        isRecord(data) &&
        data.requestSent === true &&
        Object.keys(data).length === 1
    ) {
        return { requestSent: true };
    }

    if (!isChatConversationSummary(data)) {
        throw new Error("The chat service returned an invalid start-conversation response.");
    }

    return data;
}

export async function markConversationRead(
    conversationId: string,
    accessToken: string,
    signal: AbortSignal,
): Promise<string> {
    const data = await requestChatApi(
        `/conversations/${encodeURIComponent(conversationId)}/read`,
        accessToken,
        signal,
        { method: "PATCH" },
    );

    if (
        !isRecord(data) ||
        data.read !== true ||
        typeof data.readThroughAt !== "string" ||
        !Number.isFinite(Date.parse(data.readThroughAt))
    ) {
        throw new Error("The chat service could not confirm the conversation read state.");
    }

    return data.readThroughAt;
}
