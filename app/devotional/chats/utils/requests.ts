import type { ChatTileProps } from "../types/props";
import type { ChatSearchItem } from "../types/types";
import type { ChatMessageRequest } from "../types/api";

export function toMessageRequestSearchItem(
    request: ChatMessageRequest,
): ChatSearchItem {
    return {
        id: request.id,
        type: "direct",
        sender: request.requester.displayName,
        avatar: request.requester.avatarUrl ?? undefined,
        meta: "Message request",
        message: request.openingLine ?? "",
        messageRequest: {
            id: request.id,
            createdAt: request.createdAt,
            openingLine: request.openingLine,
        },
    };
}

export function toMessageRequestTile(
    request: ChatMessageRequest,
): ChatTileProps {
    return {
        id: request.id,
        roomId: request.id,
        sender: request.requester.displayName,
        avatar: request.requester.avatarUrl ?? "",
        unread: 1,
        message: request.openingLine ?? "Message request",
        timestamp: new Date(request.createdAt),
        isRead: false,
    };
}
