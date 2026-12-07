"use client";

import Image from "next/image";
import { BsSend } from "react-icons/bs";
import { useRef, useState, useEffect, useLayoutEffect } from "react";

import { getChatTheme } from "../utils";
import { useChatMessages } from "../hooks";
import type { ChatRoomProps } from "../types/props";

import Drawer from "./Drawer";
import StateView from "./StateView";
import ChatLayout from "./ChatLayout";
import MessageBubble from "./MessageBubble";

export default function ChatRoom({
    room,
    onClose,
    participants,
    onSendMessage,
    isSending = false,
}: ChatRoomProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLElement>(null);
    const previousScrollRef = useRef<{ height: number; top: number } | null>(null);
    const skipAutoScrollRef = useRef(false);
    const [chatTheme, setChatTheme] = useState("/chat.png");
    const {
        error,
        isLoadingOlder,
        loadOlder,
        messages,
        nextCursor,
        olderError,
        retry,
        status,
    } = useChatMessages(room.id);

    const isGroup = room.type === "group";
    const roomName = room.groupName ?? room.sender;

    useEffect(() => {
        if (skipAutoScrollRef.current) {
            skipAutoScrollRef.current = false;
            return;
        }

        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    useLayoutEffect(() => {
        const previousScroll = previousScrollRef.current;
        const container = messagesContainerRef.current;
        if (!previousScroll || !container) return;

        container.scrollTop =
            previousScroll.top + container.scrollHeight - previousScroll.height;
        previousScrollRef.current = null;
    }, [messages]);

    const handleLoadOlder = async () => {
        const container = messagesContainerRef.current;
        if (container) {
            previousScrollRef.current = {
                height: container.scrollHeight,
                top: container.scrollTop,
            };
        }
        skipAutoScrollRef.current = true;

        const loadedCount = await loadOlder();
        if (loadedCount === 0) {
            previousScrollRef.current = null;
            skipAutoScrollRef.current = false;
        }
    };

    useEffect(() => {
        let isMounted = true;

        void getChatTheme().then((image) => {
            if (isMounted && image) setChatTheme(image);
        });

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <Drawer
            onClose={onClose}
            className="max-w-2xl"
            isOpen={Boolean(room)}
            ariaLabel={`${roomName} conversation`}
        >
            <Image
                fill
                alt=""
                preload
                sizes="100vw"
                src={chatTheme}
                className="object-cover opacity-45"
            />

            <ChatLayout
                room={room}
                onClose={onClose}
                isSending={isSending}
                participants={participants}
                onSendMessage={onSendMessage}
            >
                <main
                    ref={messagesContainerRef}
                    className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 py-5 space-y-4 scrollbar-none"
                >
                    {messages.length === 0 &&
                        status === "loading" ? (
                        <StateView
                            status="loading"
                            title="Loading messages..."
                        />
                    ) : messages.length === 0 &&
                        status === "error" ? (
                        <StateView
                            status="error"
                            onRetry={retry}
                            description={error}
                        />
                    ) : messages.length === 0 ? (
                        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
                            <div className="size-14 rounded-full bg-neutral-900 grid place-items-center mb-3">
                                <BsSend
                                    size={22}
                                    className="text-neutral-600"
                                />
                            </div>

                            <h3 className="text-sm font-bold text-neutral-300">
                                Start a conversation
                            </h3>

                            <p className="text-[11px] text-neutral-500 mt-1">
                                Send a message to get things started.
                            </p>
                        </div>
                    ) : (
                        <>
                            {status === "error" && (
                                <StateView
                                    compact
                                    status="error"
                                    description={error}
                                    onRetry={retry}
                                />
                            )}

                            {olderError && (
                                <StateView
                                    compact
                                    status="error"
                                    description={olderError}
                                    onRetry={() => void handleLoadOlder()}
                                />
                            )}

                            {nextCursor && (
                                <button
                                    type="button"
                                    disabled={isLoadingOlder}
                                    onClick={() => void handleLoadOlder()}
                                    className="mx-auto block rounded-full border border-neutral-800 px-4 py-2 text-[11px] text-neutral-300 transition-colors hover:bg-neutral-900 disabled:cursor-wait disabled:opacity-60"
                                >
                                    {isLoadingOlder
                                        ? "Loading older messages..."
                                        : "Load older messages"}
                                </button>
                            )}

                            {messages.map((item) => (
                                <MessageBubble
                                    key={item.id}
                                    message={item}
                                    isGroup={isGroup}
                                />
                            ))}
                        </>
                    )}

                    <div ref={messagesEndRef} />
                </main>
            </ChatLayout>
        </Drawer>
    );
}
