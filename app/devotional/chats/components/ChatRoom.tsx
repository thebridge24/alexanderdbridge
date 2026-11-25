"use client";

import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import { BsSend, BsPeople, BsArrowLeftShort } from "react-icons/bs";

import { getChatTheme } from "../utils";
import type { ChatRoomProps } from "../types/props";
import type { ChatDataStatus } from "../types/types";

import Drawer from "./Drawer";
import Avatar from "./Avatar";
import StateView from "./StateView";
import ChatAction from "./ChatAction";
import MessageBubble from "./MessageBubble";
import Preloader from "@/app/components/ui/Preloader";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

export default function ChatRoom({
    room,
    onClose,
    messages,
    onRoomAction,
    messageError,
    onSendMessage,
    messageStatus,
    onRetryMessages,
    isSending = false,
}: ChatRoomProps) {
    const [message, setMessage] = useState("");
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

        return () => { isMounted = false };
    }, []);

    const handleSend = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || isSending) return;

        onSendMessage(trimmedMessage);
        setMessage("");
    };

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
                className="object-cover"
            />

            {/* Header */}
            <header className="shrink-0 z-99 flex items-center gap-2 p-3 border-b border-neutral-900 bg-black">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close conversation"
                    className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                    <BsArrowLeftShort size={20} />
                </button>

                {room.avatar ? (
                    <Avatar size={34} alt={roomName} src={room.avatar} />
                ) : (
                    <div className="size-8.5 shrink-0 rounded-full bg-neutral-900 border border-neutral-800 grid place-items-center">
                        {isGroup ? (
                            <BsPeople className="text-neutral-400" size={15} />
                        ) : (
                            <span className="text-xs font-bold">
                                {roomName.charAt(0).toUpperCase()}
                            </span>
                        )}
                    </div>
                )}

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                        <h2 className="text-[13px] font-bold text-white truncate">{roomName}</h2>

                        {!isGroup && room.verificationTier && (
                            <VerifiedBadge
                                size="xs"
                                className="p-0"
                                name={room.sender}
                                tier={room.verificationTier}
                            />
                        )}
                    </div>

                    <p className="text-[10px] text-neutral-500">{room.meta}</p>
                </div>
                <ChatAction
                    isGroup={isGroup}
                    onAction={(action) => onRoomAction(action, room)}
                />
            </header>

            {/* Messages */}
            <main className="flex-1 min-h-0 overflow-y-auto px-4 py-5 space-y-4 scrollbar-none">
                {messages.length === 0 && resolvedMessageStatus === "loading" ? (
                    <StateView status="loading" title="Loading messages..." />
                ) : messages.length === 0 && resolvedMessageStatus === "error" ? (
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
                            <BsSend size={22} className="text-neutral-600" />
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
                            <MessageBubble key={item.id} message={item} isGroup={isGroup} />
                        ))}
                    </>
                )}

                <div ref={messagesEndRef} />
            </main>

            {/* Message Input */}
            <footer className="shrink-0 z-9 p-3">
                <form
                    onSubmit={handleSend}
                    className="flex items-center gap-2"
                >
                    <input
                        type="text"
                        name="message"
                        value={message}
                        autoComplete="off"
                        placeholder="Write a message..."
                        onChange={(event) => setMessage(event.target.value)}
                        className="flex-1 min-w-0 bg-neutral-950 border border-neutral-800 rounded-full px-4 py-3 text-base sm:text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-600 transition-colors"
                    />

                    <button
                        type="submit"
                        aria-label="Send message"
                        disabled={!message.trim() || isSending}
                        className="size-11 shrink-0 rounded-full bg-red-600 hover:bg-red-700 grid place-items-center text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {isSending ? (
                            <Preloader size="sm" />
                        ) : (
                            <BsSend size={18} />
                        )}
                    </button>
                </form>
            </footer>
        </Drawer>
    );
}
