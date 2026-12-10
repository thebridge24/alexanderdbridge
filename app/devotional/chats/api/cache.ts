import type { ChatMessage } from "../types/types";
import { mergeChatMessages } from "../utils/messages";

const CACHE_TTL = 30_000;
const MAX_CACHED_CHAT_DATA = 40;
const MAX_CACHED_CONVERSATIONS = 20;

const cache = new Map<string, CachedChatMessages>();

const chatDataCache = new Map<
    string,
    { value: unknown; cachedAt: number; maxAge: number }
>();

export interface CachedChatMessages {
    messages: ChatMessage[];
    nextCursor: string | null;
    cachedAt: number;
}

function getChatDataKey(userId: string, resource: string) {
    return `${userId}:${resource}`;
}

export function getCachedChatData<T>(
    userId: string,
    resource: string,
    maxAge: number,
): T | undefined {
    const key = getChatDataKey(userId, resource);
    const entry = chatDataCache.get(key);
    if (
        !entry ||
        Date.now() - entry.cachedAt >= Math.min(maxAge, entry.maxAge)
    ) {
        chatDataCache.delete(key);
        return undefined;
    }

    chatDataCache.delete(key);
    chatDataCache.set(key, entry);
    return entry.value as T;
}

export function setCachedChatData<T>(
    userId: string,
    resource: string,
    value: T,
    maxAge: number,
) {
    const key = getChatDataKey(userId, resource);
    chatDataCache.delete(key);
    chatDataCache.set(key, { value, cachedAt: Date.now(), maxAge });

    if (chatDataCache.size > MAX_CACHED_CHAT_DATA) {
        const oldestKey = chatDataCache.keys().next().value;
        if (oldestKey) chatDataCache.delete(oldestKey);
    }
}

export function invalidateChatData(userId: string, resource: string) {
    chatDataCache.delete(getChatDataKey(userId, resource));
}

export function invalidateChatDirectory(userId: string) {
    invalidateChatData(userId, "directory");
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
    pendingId?: string,
) {
    const cached = getCachedChatMessages(userId, conversationId);
    const currentMessages = cached?.messages ?? [];
    const messages = pendingId
        ? currentMessages.some((item) => item.id === pendingId)
            ? currentMessages.map((item) =>
                item.id === pendingId
                    ? { ...message, clientId: pendingId }
                    : item,
            )
            : mergeChatMessages(
                currentMessages,
                [{ ...message, clientId: pendingId }],
            )
        : mergeChatMessages(currentMessages, [message]);
    const result = {
        messages,
        nextCursor: cached?.nextCursor ?? null,
        cachedAt: Date.now(),
    };
    saveChatMessageCache(userId, conversationId, result);
    return result;
}
