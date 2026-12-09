"use client";

import { useCallback, useEffect, useRef } from "react";

import { getChatSession } from "../api/client";
import { createChatGroup } from "../api/groups";
import { invalidateChatDirectory } from "../api/cache";
import type { GroupConversationSummary } from "../types/api";
import type { NewGroupData } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";

export default function useCreateGroup(
    onCreated: (group: GroupConversationSummary) => void,
) {
    const controllerRef = useRef<AbortController | null>(null);
    const isCreatingRef = useRef(false);

    useEffect(
        () => () => controllerRef.current?.abort(),
        [],
    );

    return useCallback(
        async (data: NewGroupData) => {
            if (isCreatingRef.current) return;
            if (data.avatar) {
                throw new Error(
                    "Remove the selected image; group image uploads are not supported yet.",
                );
            }
            if (data.scheduledDate) {
                throw new Error(
                    "Turn off meeting scheduling; the chat backend does not support scheduled groups yet.",
                );
            }

            isCreatingRef.current = true;
            const controller = new AbortController();
            controllerRef.current = controller;

            try {
                const session = await getChatSession();
                const group = await createChatGroup(
                    {
                        name: data.name,
                        description: data.description,
                        memberIds: data.memberIds,
                        visibility: data.visibility,
                    },
                    session.accessToken,
                    controller.signal,
                );
                if (controller.signal.aborted) return;

                invalidateChatDirectory(session.userId);
                onCreated(group);
            } catch (error) {
                throw new Error(
                    getChatErrorMessage(
                        error,
                        "The group could not be created.",
                    ),
                );
            } finally {
                isCreatingRef.current = false;
                if (controllerRef.current === controller) {
                    controllerRef.current = null;
                }
            }
        },
        [onCreated],
    );
}
