"use client";

import { useState, useEffect, useCallback } from "react";

import { getChatSession } from "../api/client";
import { fetchChatPeople } from "../api/people";
import { getChatErrorMessage } from "../utils/errors";
import type { Person, ChatPerson, GroupMember } from "../types/types";
import {
    getCachedChatData,
    setCachedChatData,
    invalidateChatData,
} from "../api/cache";

const PEOPLE_CACHE_TTL = 60_000;

interface ChatPeopleCache {
    people: ChatPerson[];
    members: GroupMember[];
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
        if (currentUser?.id) invalidateChatData(currentUser.id, "people");
        setAttempt((current) => current + 1);
    }, [currentUser?.id]);

    useEffect(() => {
        if (!enabled || isLoaded) return;

        const controller = new AbortController();
        let isCurrent = true;

        const loadPeople = async () => {
            try {
                const { accessToken, currentUser } = await getChatSession();
                if (!isCurrent) return;
                setCurrentUser(currentUser);

                const cached = getCachedChatData<ChatPeopleCache>(
                    currentUser.id,
                    "people",
                    PEOPLE_CACHE_TTL,
                );
                if (cached) {
                    setPeople(cached.people);
                    setMembers(cached.members);
                    setIsLoaded(true);
                    return;
                }

                const { people: suggestedPeople, members: suggestedMembers } =
                    await fetchChatPeople(accessToken, controller.signal);
                if (!isCurrent) return;

                setCachedChatData(
                    currentUser.id,
                    "people",
                    { people: suggestedPeople, members: suggestedMembers },
                    PEOPLE_CACHE_TTL,
                );
                setPeople(suggestedPeople);
                setMembers(suggestedMembers);
                setIsLoaded(true);
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setPeople(undefined);
                setMembers(undefined);
                setError(
                    getChatErrorMessage(loadError, "People could not be loaded."),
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
