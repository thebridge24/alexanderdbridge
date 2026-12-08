import { requestChatApi } from "./client";
import type {
    ChatLastMessage,
    ChatConversationSummary,
    GroupConversationSummary,
    DirectConversationSummary,
} from "../types/api";
import { isChatUserPreview, isRecord } from "./validation";

function isLastMessage(value: unknown): value is ChatLastMessage | null {
    return (
        value === null ||
        (isRecord(value) &&
            typeof value.id === "string" &&
            typeof value.body === "string" &&
            typeof value.senderId === "string" &&
            typeof value.createdAt === "string" &&
            Number.isFinite(Date.parse(value.createdAt)))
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
        !Number.isInteger(value.participantCount) ||
        value.participantCount < 1
    ) {
        return false;
    }

    if (value.visibility === "public") return true;

    return (
        value.visibility === "private" &&
        Array.isArray(value.participants) &&
        value.participants.every(isChatUserPreview)
    );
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
