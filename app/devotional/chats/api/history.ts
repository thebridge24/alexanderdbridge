import type { Person } from "../types/types";
import type { ChatMessage } from "../types/types";
import { fetchConversationMessages } from "./messages";
import {
    toChatMessage,
    sortChatMessages,
    mergeChatMessages,
} from "../utils/messages";
import {
    saveChatMessageCache,
    getCachedChatMessages,
    type CachedChatMessages,
} from "./cache";

export interface ChatMessageSession {
    accessToken: string;
    userId: string;
    currentUser: Person;
}

export async function fetchLatestChatMessages(
    conversationId: string,
    session: ChatMessageSession,
    signal: AbortSignal,
    cached?: CachedChatMessages,
) {
    const page = await fetchConversationMessages(
        conversationId,
        session.accessToken,
        signal,
    );
    const latestMessages = sortChatMessages(
        page.items.map((message) => toChatMessage(message, session.userId)),
    );
    const mostRecentCache =
        getCachedChatMessages(session.userId, conversationId) ?? cached;
    const cachedMessages = mostRecentCache?.messages ?? [];
    const firstLatestMessage = latestMessages[0];
    const lastLatestMessage = latestMessages[latestMessages.length - 1];
    const preservedCachedMessages = firstLatestMessage && lastLatestMessage
        ? cachedMessages.filter((message) => {
            const timestamp = message.timestamp.getTime();
            return (
                timestamp < firstLatestMessage.timestamp.getTime() ||
                timestamp > lastLatestMessage.timestamp.getTime()
            );
        })
        : cachedMessages;
    const messages = mergeChatMessages(preservedCachedMessages, latestMessages);
    const result: CachedChatMessages = {
        messages,
        nextCursor: page.nextCursor,
        cachedAt: Date.now(),
    };

    saveChatMessageCache(session.userId, conversationId, result);
    return result;
}

export async function fetchOlderChatMessages(
    conversationId: string,
    session: ChatMessageSession,
    cursor: string,
    currentMessages: ChatMessage[],
    signal: AbortSignal,
) {
    const page = await fetchConversationMessages(
        conversationId,
        session.accessToken,
        signal,
        cursor,
    );
    const olderMessages = page.items.map((message) =>
        toChatMessage(message, session.userId),
    );
    const latestCache = getCachedChatMessages(
        session.userId,
        conversationId,
    );
    const result: CachedChatMessages = {
        messages: mergeChatMessages(
            latestCache?.messages ?? currentMessages,
            olderMessages,
        ),
        nextCursor: page.nextCursor,
        cachedAt: Date.now(),
    };

    saveChatMessageCache(session.userId, conversationId, result);
    return result;
}
