"use client";

import { useState, useEffect, useCallback } from "react";

import { getChatSession } from "../api/client";
import { fetchChatPeople } from "../api/people";
import { getChatErrorMessage } from "../utils/errors";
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
                const { accessToken, currentUser } = await getChatSession();
                setCurrentUser(currentUser);

                const { people: suggestedPeople, members: suggestedMembers } =
                    await fetchChatPeople(accessToken, controller.signal);
                if (!isCurrent) return;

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
