import type { ChatMessage } from "../types/types";
import { fetchConversationMessages } from "./messages";
import {
    toChatMessage,
    sortChatMessages,
    mergeChatMessages,
} from "../utils/messages";

const CACHE_TTL = 30_000;
const MAX_CACHED_CONVERSATIONS = 20;
const cache = new Map<string, CachedChatMessages>();

export interface CachedChatMessages {
    messages: ChatMessage[];
    nextCursor: string | null;
    cachedAt: number;
}

export interface ChatMessageSession {
    accessToken: string;
    userId: string;
}

function getCacheKey(userId: string, conversationId: string) {
    return `${userId}:${conversationId}`;
}

function saveCache(key: string, value: CachedChatMessages) {
    cache.delete(key);
    cache.set(key, value);

    if (cache.size > MAX_CACHED_CONVERSATIONS) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey) cache.delete(oldestKey);
    }
}

export function getCachedChatMessages(
    userId: string,
    conversationId: string,
) {
    const key = getCacheKey(userId, conversationId);
    const cached = cache.get(key);
    if (cached) saveCache(key, cached);
    return cached;
}

export function isChatMessageCacheFresh(cached: CachedChatMessages) {
    return Date.now() - cached.cachedAt < CACHE_TTL;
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
    const firstLatestMessage = latestMessages[0];
    const olderCachedMessages =
        cached && firstLatestMessage
            ? cached.messages.filter(
                (message) =>
                    message.timestamp.getTime() <
                    firstLatestMessage.timestamp.getTime(),
            )
            : [];
    const messages = mergeChatMessages(olderCachedMessages, latestMessages);
    const result = {
        messages,
        nextCursor: page.nextCursor,
        cachedAt: Date.now(),
    };

    saveCache(getCacheKey(session.userId, conversationId), result);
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
    const result = {
        messages: mergeChatMessages(currentMessages, olderMessages),
        nextCursor: page.nextCursor,
        cachedAt: Date.now(),
    };

    saveCache(getCacheKey(session.userId, conversationId), result);
    return result;
}
