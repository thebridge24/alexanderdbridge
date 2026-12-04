"use client";

import { useState, useEffect, useCallback } from "react";

import { fetchChatPeople } from "../api/people";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Person, ChatPerson, GroupMember } from "../types/types";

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
                    setCurrentUser(undefined);
                    throw new Error("Sign in to find people for chats and groups.");
                }

                const metadata = user.user_metadata;
                const metadataName =
                    typeof metadata.full_name === "string"
                        ? metadata.full_name.trim()
                        : "";
                const alternateName =
                    typeof metadata.name === "string" ? metadata.name.trim() : "";
                const metadataAvatar =
                    typeof metadata.avatar_url === "string"
                        ? metadata.avatar_url.trim()
                        : "";
                const alternateAvatar =
                    typeof metadata.picture === "string"
                        ? metadata.picture.trim()
                        : "";
                const name =
                    metadataName ||
                    alternateName ||
                    user.email?.split("@")[0] ||
                    "You";
                const avatar = metadataAvatar || alternateAvatar || undefined;
                setCurrentUser({ id: user.id, name, avatar });

                const { people: suggestedPeople, members: suggestedMembers } =
                    await fetchChatPeople(token, controller.signal);
                if (!isCurrent) return;

                setPeople(suggestedPeople);
                setMembers(suggestedMembers);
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
