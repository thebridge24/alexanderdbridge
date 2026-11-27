"use client";

import { useState, useEffect, useCallback } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Person, ChatPerson, GroupMember } from "../types/types";

interface ApiPerson {
    id: string;
    name: string;
    avatarUrl: string;
    isFollowing: boolean;
    verificationTier: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isApiPerson(value: unknown): value is ApiPerson {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.name === "string" &&
        typeof value.avatarUrl === "string" &&
        (typeof value.verificationTier === "string" ||
            value.verificationTier === null) &&
        typeof value.isFollowing === "boolean"
    );
}

function getMetadataString(value: unknown): string | undefined {
    return typeof value === "string" && value.trim()
        ? value.trim()
        : undefined;
}

async function readUsers(response: Response): Promise<ApiPerson[]> {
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
        !payload.users.every(isApiPerson)
    ) {
        throw new Error("The people service returned unexpected data.");
    }

    return payload.users;
}

export default function useChatPeople(enabled: boolean) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [isLoaded, setIsLoaded] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [people, setPeople] = useState<ChatPerson[]>();
    const [members, setMembers] = useState<GroupMember[]>();
    const [currentUser, setCurrentUser] = useState<Person>();

    const retry = useCallback(() => {
        setError(undefined);
        setIsLoading(true);
        setIsLoaded(false);
        setAttempt((current) => current + 1);
    }, []);

    useEffect(() => {
        if (!enabled || isLoaded) return;

        const controller = new AbortController();
        let isCurrent = true;

        const loadPeople = async () => {
            setIsLoading(true);
            setError(undefined);

            try {
                const supabase = createSupabaseBrowserClient();
                if (!supabase) {
                    throw new Error("People search is not configured.");
                }

                const { data, error: sessionError } =
                    await supabase.auth.getSession();
                if (sessionError) throw sessionError;
                const user = data.session?.user;
                const token = data.session?.access_token;
                if (!user || !token) {
                    throw new Error("Sign in to find people for chats and groups.");
                }

                setCurrentUser({
                    id: user.id,
                    name:
                        getMetadataString(user.user_metadata.full_name) ??
                        getMetadataString(user.user_metadata.name) ??
                        getMetadataString(user.email?.split("@")[0]) ??
                        "You",
                    avatar:
                        getMetadataString(user.user_metadata.avatar_url) ??
                        getMetadataString(user.user_metadata.picture),
                });

                const headers = { Authorization: `Bearer ${token}` };
                const [suggestionsResponse, followersResponse] =
                    await Promise.all([
                        fetch("/api/users/suggestions", {
                            headers,
                            signal: controller.signal,
                        }),
                        fetch("/api/users/me/connections?tab=followers", {
                            headers,
                            signal: controller.signal,
                        }),
                    ]);

                const [suggestions, followers] = await Promise.all([
                    readUsers(suggestionsResponse),
                    readUsers(followersResponse),
                ]);
                if (!isCurrent) return;

                const followerIds = new Set(followers.map((person) => person.id));
                setPeople(
                    suggestions.map((person) => ({
                        id: person.id,
                        name: person.name,
                        avatarUrl: person.avatarUrl || undefined,
                        verificationTier: person.verificationTier,
                        isMutual:
                            person.isFollowing && followerIds.has(person.id),
                    })),
                );
                setMembers(
                    suggestions.map((person) => ({
                        id: person.id,
                        name: person.name,
                        avatarUrl: person.avatarUrl || undefined,
                        verificationTier: person.verificationTier,
                    })),
                );
                setIsLoaded(true);
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setPeople(undefined);
                setMembers(undefined);
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : "People could not be loaded.",
                );
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        void loadPeople();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt, enabled, isLoaded]);

    return { people, members, currentUser, isLoading, error, retry };
}
