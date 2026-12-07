import type { ChatMessage } from "../types/types";
import type { ChatApiMessage } from "../types/api";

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
