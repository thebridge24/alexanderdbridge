import type { ChatTileProps } from "../types/props";
import type { ChatSearchItem } from "../types/types";
import type { ChatMessageRequest } from "../types/api";

export function toMessageRequestSearchItem(
    request: ChatMessageRequest,
    currentUserId: string,
): ChatSearchItem {
    const isSent = request.requesterId === currentUserId;
    const otherUser = isSent ? request.target : request.requester;

    return {
        id: request.id,
        type: "direct",
        sender: otherUser.displayName,
        avatar: otherUser.avatarUrl ?? undefined,
        meta: "Message request",
        message: request.openingLine ?? "",
        unreadCount: isSent ? 0 : 1,
        lastMessageSenderId: isSent ? currentUserId : request.requesterId,
        messageRequest: {
            id: request.id,
            createdAt: request.createdAt,
            openingLine: request.openingLine,
            direction: isSent ? "sent" : "received",
        },
    };
}

export function toMessageRequestTile(
    request: ChatMessageRequest,
    currentUserId: string,
): ChatTileProps {
    const isSent = request.requesterId === currentUserId;
    const otherUser = isSent ? request.target : request.requester;

    return {
        id: request.id,
        roomId: request.id,
        sender: otherUser.displayName,
        avatar: otherUser.avatarUrl ?? "",
        unread: isSent ? 0 : 1,
        message: request.openingLine ?? "Message request",
        timestamp: new Date(request.createdAt),
        isRead: false,
        isLastMessageMine: isSent,
    };
}
