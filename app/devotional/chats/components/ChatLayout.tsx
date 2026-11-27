"use client";

import { useState } from "react";
import type { SubmitEvent } from "react";
import { BsSend, BsPeople, BsArrowLeftShort } from "react-icons/bs";

import Avatar from "./Avatar";
import ChatAction from "./ChatAction";
import Preloader from "@/app/components/ui/Preloader";
import type { ChatLayoutProps } from "../types/props";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";
import RoomInfo from "./RoomInfo";

export default function ChatLayout({
    room,
    onClose,
    children,
    onRoomAction,
    participants,
    onSendMessage,
    isSending = false,
}: ChatLayoutProps) {
    const [message, setMessage] = useState("");
    const [isInfoOpen, setIsInfoOpen] = useState(false);

    const isGroup = room.type === "group";
    const roomName = room.groupName ?? room.sender;

    const handleSend = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || isSending) return;

        onSendMessage(trimmedMessage);
        setMessage("");
    };

    return (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
            <header className="relative z-21 shrink-0 flex items-center gap-2 p-3 bg-black">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close conversation"
                    className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                    <BsArrowLeftShort size={24} />
                </button>

                <button
                    type="button"
                    onClick={() => setIsInfoOpen(true)}
                    aria-label={`View ${roomName} information`}
                    className="flex flex-1 min-w-0 items-center gap-2 text-left"
                >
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

                    <div className="min-w-0">
                        <div className="flex items-center gap-1">
                            <h2 className="text-[13px] font-bold text-white truncate">
                                {roomName}
                            </h2>

                            {!isGroup && room.verificationTier && (
                                <VerifiedBadge
                                    size="xs"
                                    className="p-0"
                                    name={room.sender}
                                    tier={room.verificationTier}
                                />
                            )}
                        </div>

                        <p className="text-[10px] text-neutral-500">
                            {room.meta}
                        </p>
                    </div>
                </button>

                <ChatAction
                    isGroup={isGroup}
                    onAction={(action) => onRoomAction(action, room)}
                />
            </header>

            {children}

            <footer className="relative z-20 shrink-0 p-3">
                <form onSubmit={handleSend} className="flex items-center gap-2" >
                    <input
                        type="text"
                        name="message"
                        value={message}
                        autoComplete="off"
                        placeholder="Write a message..."
                        onChange={(event) => setMessage(event.target.value)}
                        className="flex-1 min-w-0 bg-neutral-950 border border-neutral-800 rounded-full px-4 py-3 text-base sm:text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#800020] transition-colors"
                    />

                    <button
                        type="submit"
                        aria-label="Send message"
                        disabled={!message.trim() || isSending}
                        className="size-11 shrink-0 rounded-full bg-[#800020] hover:bg-red-900 grid place-items-center text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {isSending ? (
                            <Preloader size="sm" />
                        ) : (
                            <BsSend size={18} />
                        )}
                    </button>
                </form>
            </footer>

            <RoomInfo
                isOpen={isInfoOpen}
                room={room}
                participants={participants}
                onClose={() => setIsInfoOpen(false)}
            />
        </div>
    );
}
