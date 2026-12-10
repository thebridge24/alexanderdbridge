import type { ChatReadReceipt, ChatUserPreview } from "../types/api";

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function isChatUserPreview(value: unknown): value is ChatUserPreview {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.displayName === "string" &&
        (typeof value.avatarUrl === "string" || value.avatarUrl === null) &&
        (typeof value.verificationTier === "string" ||
            value.verificationTier === null)
    );
}

export function isChatReadReceipt(value: unknown): value is ChatReadReceipt {
    return (
        isRecord(value) &&
        typeof value.isRead === "boolean" &&
        typeof value.readByCount === "number" &&
        Number.isInteger(value.readByCount) &&
        value.readByCount >= 0 &&
        typeof value.recipientCount === "number" &&
        Number.isInteger(value.recipientCount) &&
        value.recipientCount >= 0
    );
}
