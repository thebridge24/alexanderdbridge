"use client";

import { useCallback, useEffect, useRef } from "react";

import { getChatSession } from "../api/client";
import type { NewChatData } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import { invalidateChatDirectory } from "../api/cache";
import { startConversation } from "../api/conversations";
import type { StartConversationResult } from "../types/api";
import { publishDirectoryRealtime } from "../api/realtime";

export default function useStartConversation(
    onStarted: (result: StartConversationResult) => void,
) {
    const controllerRef = useRef<AbortController | null>(null);
    const isStartingRef = useRef(false);

    useEffect(
        () => () => {
            controllerRef.current?.abort();
        },
        [],
    );

    return useCallback(
        async (data: NewChatData) => {
            if (isStartingRef.current) return;

            isStartingRef.current = true;
            const controller = new AbortController();
            controllerRef.current = controller;

            try {
                const session = await getChatSession();
                const result = await startConversation(
                    data.person.id,
                    data.message,
                    session.accessToken,
                    controller.signal,
                );
                if (controller.signal.aborted) return;

                invalidateChatDirectory(session.userId);
                if ("requestSent" in result) {
                    void publishDirectoryRealtime(
                        data.person.id,
                        "request",
                    ).catch((error) => {
                        console.error(
                            "Chat realtime request broadcast failed.",
                            error,
                        );
                    });
                }
                onStarted(result);
            } catch (error) {
                throw new Error(
                    getChatErrorMessage(
                        error,
                        "The conversation could not be started.",
                    ),
                );
            } finally {
                isStartingRef.current = false;
                if (controllerRef.current === controller) {
                    controllerRef.current = null;
                }
            }
        },
        [onStarted],
    );
}