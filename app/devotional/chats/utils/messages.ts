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
    return [...messages].sort((first, second) => {
        const timestampDifference =
            first.timestamp.getTime() - second.timestamp.getTime();

        if (timestampDifference !== 0) {
            return timestampDifference;
        }

        return first.id.localeCompare(second.id);
    });
}

export function replacePendingChatMessage(
    messages: ChatMessage[],
    pendingId: string,
    message: ChatMessage,
) {
    const existingPending = messages.find(
        (item) => item.id === pendingId || item.clientId === pendingId,
    );
    const normalizedMessage: ChatMessage = {
        ...message,
        clientId: pendingId,
        // Prevent a clock-skewed server timestamp from pushing a sent message
        // earlier than its own optimistic timestamp or a subsequent message.
        timestamp:
            existingPending &&
                message.timestamp.getTime() < existingPending.timestamp.getTime()
                ? existingPending.timestamp
                : message.timestamp,
    };

    const alreadyHasConfirmed = messages.some(
        (item) => item.id === message.id && item.id !== pendingId,
    );

    if (alreadyHasConfirmed) {
        return messages.filter((item) => item.id !== pendingId);
    }

    let replaced = false;
    const next = messages.map((item) => {
        if (item.id !== pendingId && item.clientId !== pendingId) {
            return item;
        }
        replaced = true;
        return normalizedMessage;
    });

    return replaced ? next : [...next, normalizedMessage];
}

export function mergeChatMessages(
    currentMessages: ChatMessage[],
    incomingMessages: ChatMessage[],
    options?: { sort?: boolean },
) {
    const shouldSort = options?.sort ?? true;
    const messagesById = new Map(
        currentMessages.map((message) => [message.id, message]),
    );

    for (const message of incomingMessages) {
        const existing = messagesById.get(message.id);
        messagesById.set(
            message.id,
            existing
                ? {
                    ...message,
                    clientId: existing.clientId ?? message.clientId,
                    timestamp:
                        message.timestamp.getTime() <
                            existing.timestamp.getTime()
                            ? existing.timestamp
                            : message.timestamp,
                }
                : message,
        );
    }

    const merged = [...messagesById.values()];
    return shouldSort ? sortChatMessages(merged) : merged;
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
