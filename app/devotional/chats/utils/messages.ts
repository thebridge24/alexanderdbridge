import type { ChatApiMessage } from "../types/api";
import type { ChatMessage, ChatSearchItem } from "../types/types";

export function toChatMessage(
    message: ChatApiMessage,
    currentUserId: string,
): ChatMessage {
    return {
        id: message.id,
        roomId: message.conversationId,
        sender: message.sender.displayName,
        content: message.isDeleted ? "This message was deleted." : message.body,
        avatar: message.sender.avatarUrl ?? undefined,
        isMine: message.senderId === currentUserId,
        timestamp: new Date(message.createdAt),
        deliveryStatus: "sent",
    };
}

export function toMessageRequestChatMessage(
    room: ChatSearchItem,
): ChatMessage | null {
    const request = room.messageRequest;
    const openingLine = request?.openingLine?.trim();
    if (!request || !openingLine) return null;

    return {
        id: request.id,
        roomId: room.id,
        sender: room.sender,
        content: openingLine,
        avatar: room.avatar,
        isMine: false,
        timestamp: new Date(request.createdAt),
    };
}

export function sortChatMessages(messages: ChatMessage[]) {
    return messages.sort(
        (first, second) =>
            first.timestamp.getTime() - second.timestamp.getTime(),
    );
}

export function mergeChatMessages(
    currentMessages: ChatMessage[],
    incomingMessages: ChatMessage[],
) {
    const messagesById = new Map(
        currentMessages.map((message) => [message.id, message]),
    );
    for (const message of incomingMessages) {
        messagesById.set(message.id, message);
    }
    return sortChatMessages([...messagesById.values()]);
}

export function applyReadReceipt(
    messages: ChatMessage[],
    readThroughAt: string | null,
) {
    if (!readThroughAt || !Number.isFinite(Date.parse(readThroughAt))) {
        return messages;
    }

    const readTime = Date.parse(readThroughAt);
    return messages.map((message) => {
        if (!message.isMine || message.deliveryStatus === "sending") {
            return message;
        }

        const deliveryStatus: ChatMessage["deliveryStatus"] =
            message.timestamp.getTime() <= readTime ? "read" : "sent";
        return { ...message, deliveryStatus };
    });
}
