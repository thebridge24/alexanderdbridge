import type { ChatUserPreview } from "../types/api";

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function isChatUserPreview(value: unknown): value is ChatUserPreview {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.displayName === "string" &&
        (typeof value.avatarUrl === "string" || value.avatarUrl === null)
    );
}
