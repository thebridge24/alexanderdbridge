"use client";

import Image from "next/image";
import { BsSend } from "react-icons/bs";
import { useRef, useState, useEffect } from "react";

import { getChatTheme } from "../utils";
import type { ChatRoomProps } from "../types/props";
import type { ChatDataStatus } from "../types/types";

import Drawer from "./Drawer";
import StateView from "./StateView";
import ChatLayout from "./ChatLayout";
import MessageBubble from "./MessageBubble";

export default function ChatRoom({
    room,
    onClose,
    messages,
    onRoomAction,
    participants,
    messageError,
    onSendMessage,
    messageStatus,
    onRetryMessages,
    isSending = false,
}: ChatRoomProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [chatTheme, setChatTheme] = useState("/chat.png");

    const isGroup = room.type === "group";

    const roomName = room.groupName ?? room.sender;

    const resolvedMessageStatus: ChatDataStatus = messageStatus ?? (messages.length > 0 ? "ready" : "empty");

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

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
            isOpen={Boolean(room)}
            ariaLabel={`${roomName} conversation`}
            className="w-full max-w-2xl bg-black border-l border-neutral-800"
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
                onRoomAction={onRoomAction}
                onSendMessage={onSendMessage}
            >
                <main className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 py-5 space-y-4 scrollbar-none">
                    {messages.length === 0 &&
                        resolvedMessageStatus === "loading" ? (
                        <StateView
                            status="loading"
                            title="Loading messages..."
                        />
                    ) : messages.length === 0 &&
                        resolvedMessageStatus === "error" ? (
                        <StateView
                            status="error"
                            onRetry={onRetryMessages}
                            description={messageError}
                        />
                    ) : messages.length === 0 ? (
                        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
                            {resolvedMessageStatus === "refreshing" && (
                                <StateView
                                    compact
                                    status="refreshing"
                                    title="Refreshing messages..."
                                />
                            )}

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
                            {(resolvedMessageStatus === "refreshing" ||
                                resolvedMessageStatus === "error") && (
                                    <StateView
                                        compact
                                        onRetry={onRetryMessages}
                                        description={messageError}
                                        status={resolvedMessageStatus}
                                    />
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
