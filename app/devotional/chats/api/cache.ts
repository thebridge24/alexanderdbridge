import type { ChatMessage } from "../types/types";
import { mergeChatMessages } from "../utils/messages";

const CACHE_TTL = 30_000;
const MAX_CACHED_CONVERSATIONS = 20;
const cache = new Map<string, CachedChatMessages>();

export interface CachedChatMessages {
    messages: ChatMessage[];
    nextCursor: string | null;
    cachedAt: number;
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

export function saveChatMessageCache(
    userId: string,
    conversationId: string,
    value: CachedChatMessages,
) {
    saveCache(getCacheKey(userId, conversationId), value);
}

export function isChatMessageCacheFresh(cached: CachedChatMessages) {
    return Date.now() - cached.cachedAt < CACHE_TTL;
}

export function cacheSentChatMessage(
    userId: string,
    conversationId: string,
    message: ChatMessage,
) {
    const cached = getCachedChatMessages(userId, conversationId);
    const result = {
        messages: mergeChatMessages(cached?.messages ?? [], [message]),
        nextCursor: cached?.nextCursor ?? null,
        cachedAt: Date.now(),
    };
    saveChatMessageCache(userId, conversationId, result);
    return result;
}
