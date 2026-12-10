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
        deliveryStatus: message.isRead ? "read" : "sent",
        verificationTier: message.sender.verificationTier,
    };
}

export function toMessageRequestChatMessage(
    room: ChatSearchItem,
): ChatMessage | null {
    const request = room.messageRequest;
    const isMine = request?.direction === "sent";
    const openingLine = request?.openingLine?.trim();

    if (!request || !openingLine) return null;

    return {
        id: request.id,
        roomId: room.id,
        sender: isMine ? "You" : room.sender,
        content: openingLine,
        avatar: room.avatar,
        isMine,
        timestamp: new Date(request.createdAt),
    };
}

export function sortChatMessages(messages: ChatMessage[]) {
    return [...messages].sort(
        (first, second) =>
            first.timestamp.getTime() - second.timestamp.getTime(),
    );
}

export function replacePendingChatMessage(
    messages: ChatMessage[],
    pendingId: string,
    message: ChatMessage,
) {
    const filteredMessages = messages.filter(
        (item) =>
            item.id !== pendingId &&
            item.id !== message.id &&
            item.clientId !== pendingId,
    );
    return mergeChatMessages(filteredMessages, [
        { ...message, clientId: pendingId },
    ]);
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

export interface ChatMessageDayGroup {
    key: string;
    label: string;
    date: Date;
    messages: ChatMessage[];
}

function getLocalDayKey(date: Date) {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function groupMessagesByDay(
    messages: ChatMessage[],
    now = new Date(),
): ChatMessageDayGroup[] {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const todayKey = getLocalDayKey(today);
    const yesterdayKey = getLocalDayKey(yesterday);
    const groups: ChatMessageDayGroup[] = [];

    for (const message of messages) {
        const key = getLocalDayKey(message.timestamp);
        const currentGroup = groups[groups.length - 1];
        if (currentGroup?.key === key) {
            currentGroup.messages.push(message);
            continue;
        }

        const label = key === todayKey
            ? "Today"
            : key === yesterdayKey
                ? "Yesterday"
                : new Intl.DateTimeFormat("en", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    ...(message.timestamp.getFullYear() !== today.getFullYear()
                        ? { year: "numeric" }
                        : {}),
                }).format(message.timestamp);

        groups.push({
            key,
            label,
            date: message.timestamp,
            messages: [message],
        });
    }

    return groups;
}
