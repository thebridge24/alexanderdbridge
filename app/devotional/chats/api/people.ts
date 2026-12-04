import type { SuggestedUser } from "../types/api";
import type { ChatPerson, GroupMember } from "../types/types";

interface SuggestedUsersResult {
    people: ChatPerson[];
    members: GroupMember[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isSuggestedUser(value: unknown): value is SuggestedUser {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.name === "string" &&
        typeof value.isMutual === "boolean" &&
        typeof value.avatarUrl === "string" &&
        typeof value.isFollower === "boolean" &&
        typeof value.isFollowing === "boolean" &&
        (typeof value.verificationTier === "string" ||
            value.verificationTier === null)
    );
}

async function readSuggestedUsers(response: Response): Promise<SuggestedUser[]> {
    let payload: unknown;

    try {
        payload = await response.json();
    } catch {
        throw new Error("The people service returned an invalid response.");
    }

    if (!response.ok) {
        const message =
            isRecord(payload) && typeof payload.error === "string"
                ? payload.error
                : "People could not be loaded.";
        throw new Error(message);
    }

    if (
        !isRecord(payload) ||
        !Array.isArray(payload.users) ||
        !payload.users.every(isSuggestedUser)
    ) {
        throw new Error("The people service returned unexpected data.");
    }

    return payload.users;
}

export async function fetchChatPeople(
    accessToken: string,
    signal: AbortSignal,
): Promise<SuggestedUsersResult> {
    const response = await fetch("/api/users/suggestions", {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal,
    });
    const suggestedUsers = await readSuggestedUsers(response);

    const people: ChatPerson[] = suggestedUsers.map((user) => ({
        id: user.id,
        name: user.name,
        avatar: user.avatarUrl || undefined,
        verificationTier: user.verificationTier,
        isMutual: user.isMutual,
    }));

    const members: GroupMember[] = suggestedUsers.map((user) => ({
        id: user.id,
        name: user.name,
        avatar: user.avatarUrl || undefined,
        verificationTier: user.verificationTier,
    }));

    return { people, members };
}
