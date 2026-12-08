import { requestChatApi } from "./client";
import { isChatConversationSummary } from "./conversations";
import { isChatUserPreview, isRecord } from "./validation";
import type {
    ChatMessageRequest,
    MessageRequestResponse,
    ChatConversationSummary,
} from "../types/api";

function isMessageRequest(value: unknown): value is ChatMessageRequest {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.requesterId === "string" &&
        typeof value.targetId === "string" &&
        (value.status === "pending" ||
            value.status === "accepted" ||
            value.status === "rejected") &&
        typeof value.createdAt === "string" &&
        Number.isFinite(Date.parse(value.createdAt)) &&
        typeof value.updatedAt === "string" &&
        Number.isFinite(Date.parse(value.updatedAt)) &&
        (typeof value.openingLine === "string" || value.openingLine === null) &&
        isChatUserPreview(value.requester) &&
        isChatUserPreview(value.target)
    );
}

export async function fetchMessageRequests(
    accessToken: string,
    signal: AbortSignal,
): Promise<ChatMessageRequest[]> {
    const data = await requestChatApi("/requests", accessToken, signal);
    if (!Array.isArray(data) || !data.every(isMessageRequest)) {
        throw new Error("The chat service returned an invalid message request list.");
    }

    return data;
}

export async function respondToMessageRequest(
    requestId: string,
    status: MessageRequestResponse,
    accessToken: string,
    signal: AbortSignal,
): Promise<ChatConversationSummary | null> {
    const data = await requestChatApi(
        `/requests/${encodeURIComponent(requestId)}`,
        accessToken,
        signal,
        {
            method: "PATCH",
            body: { status },
            allowMissingData: status === "rejected",
        },
    );

    if (status === "rejected") {
        if (data !== undefined) {
            throw new Error("The chat service returned an unexpected request response.");
        }
        return null;
    }

    if (!isChatConversationSummary(data)) {
        throw new Error("The chat service returned an invalid accepted conversation.");
    }

    return data;
}
