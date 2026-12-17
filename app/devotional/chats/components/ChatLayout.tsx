"use client";

import { useRef, useState, useEffect } from "react";
import type { SubmitEvent, KeyboardEvent } from "react";
import { IoSend, IoPeople, IoChevronBack, IoEllipsisVertical } from "react-icons/io5";

import Avatar from "./Avatar";
import Identity from "./Identity";
import RoomInfo from "./RoomInfo";
import Preloader from "@/app/components/ui/Preloader";
import type { ChatLayoutProps } from "../types/props";

export default function ChatLayout({
    room,
    onClose,
    children,
    currentUser,
    respondingTo,
    participants,
    onSendMessage,
    onNotifyError,
    onNotifySuccess,
    onRespondToRequest,
    isResponding = false,
}: ChatLayoutProps) {
    const [message, setMessage] = useState("");
    const [isInfoOpen, setIsInfoOpen] = useState(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const isGroup = room.type === "group";
    const roomName = isGroup
        ? room.groupName ?? room.sender
        : room.sender;

    const submitMessage = async () => {
        const trimmedMessage = message.trim();
        if (!trimmedMessage) return;

        setMessage("");
        textareaRef.current?.focus();

        const sent = await onSendMessage(trimmedMessage);
        if (!sent) {
            setMessage((current) => current || trimmedMessage);
        }

        textareaRef.current?.focus();
    };

    const handleSend = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        await submitMessage();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        // Detect Ctrl + Enter (Windows/Linux) or Cmd + Enter (Mac)
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            void submitMessage();
        }
    };

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, 112)}px`;
    }, [message]);

    return (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
            <header className="relative z-21 shrink-0 flex items-center gap-2 p-3 bg-black">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close conversation"
                    className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                    <IoChevronBack size={24} />
                </button>

                <button
                    type="button"
                    onClick={() => setIsInfoOpen(true)}
                    aria-label={`View ${roomName} information`}
                    className="flex flex-1 cursor-pointer min-w-0 items-center gap-2 text-left"
                >
                    {isGroup && !room.avatar ? (
                        <div className="grid size-8.5 shrink-0 place-items-center rounded-full border border-neutral-800 bg-neutral-900">
                            <IoPeople className="text-neutral-400" size={15} />
                        </div>
                    ) : (
                        <Avatar size={34} alt={roomName} name={roomName} src={room.avatar} />
                    )}

                    <div className="min-w-0">
                        <Identity
                            badgeSize="xs"
                            name={roomName}
                            badgeClass="p-0"
                            textClass="text-[13px]"
                            badgeName={room.sender}
                            verificationTier={!isGroup ? room.verificationTier : undefined}
                        />

                        <p className="text-[10px] text-neutral-500">
                            {room.meta}
                        </p>
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => setIsInfoOpen(true)}
                    aria-label={`View ${roomName} information`}
                    className="grid size-9 cursor-pointer place-items-center rounded-full text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                    <IoEllipsisVertical size={19} />
                </button>
            </header>

            {children}

            <footer className="relative z-20 shrink-0 p-3">
                {room.messageRequest?.direction === "sent" ? (
                    <div className="flex h-11 items-center justify-center rounded-full border border-neutral-800 bg-neutral-950 px-4 text-center">
                        <span className="text-sm font-medium text-neutral-300">
                            Message request sent
                        </span>
                    </div>
                ) : room.messageRequest ? (
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            disabled={isResponding}
                            aria-label="Reject message request"
                            onClick={() => void onRespondToRequest("rejected")}
                            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-neutral-700 bg-neutral-950 text-sm font-semibold text-neutral-200 transition-colors hover:bg-neutral-900 disabled:cursor-wait disabled:opacity-60"
                        >
                            {respondingTo === "rejected" ? (
                                <Preloader size="sm" />
                            ) : (
                                "Reject"
                            )}
                        </button>
                        <button
                            type="button"
                            disabled={isResponding}
                            aria-label="Accept message request"
                            onClick={() => void onRespondToRequest("accepted")}
                            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#800020] text-sm font-semibold text-white transition-colors hover:bg-red-900 disabled:cursor-wait disabled:opacity-60"
                        >
                            {respondingTo === "accepted" ? (
                                <Preloader size="sm" />
                            ) : (
                                "Accept"
                            )}
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSend} className="flex items-end gap-2">
                        <Avatar
                            size={36}
                            src={currentUser?.avatar}
                            alt="Your profile picture"
                            name={currentUser?.name ?? "You"}
                            className="mb-1 border border-neutral-800"
                        />

                        <div className="min-w-0 flex-1 rounded-3xl border border-neutral-800 bg-neutral-950 p-2.5 transition-colors focus-within:border-[#800020]">
                            <textarea
                                rows={1}
                                name="message"
                                value={message}
                                maxLength={4000}
                                ref={textareaRef}
                                onKeyDown={handleKeyDown}
                                placeholder="Write a message... (Ctrl+Enter to send)"
                                onChange={(event) => setMessage(event.target.value)}
                                className="block max-h-28 w-full resize-none overflow-y-auto bg-transparent text-base leading-relaxed text-white placeholder-neutral-500 outline-none disabled:opacity-60 no-scrollbar"
                            />
                        </div>

                        <button
                            type="submit"
                            aria-label="Send message"
                            disabled={!message.trim()}
                            className="mb-0.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#800020] text-white transition-colors hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <IoSend size={18} />
                        </button>
                    </form>
                )}
            </footer>

            <RoomInfo
                room={room}
                isOpen={isInfoOpen}
                participants={participants}
                onNotifyError={onNotifyError}
                onNotifySuccess={onNotifySuccess}
                onClose={() => setIsInfoOpen(false)}
            />
        </div>
    );
}
