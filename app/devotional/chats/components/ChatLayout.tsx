"use client";

import { useRef, useState, useEffect } from "react";
import type { SubmitEvent, KeyboardEvent } from "react";

import RoomInfo from "./RoomInfo";
import ChatHeader from "./ChatHeader";
import ChatComposer from "./ChatComposer";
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

    const requestDirection = room.messageRequest?.direction;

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
            <ChatHeader
                room={room}
                onClose={onClose}
                onOpenInfo={() => setIsInfoOpen(true)}
            />

            {children}

            <ChatComposer
                message={message}
                onSend={handleSend}
                onKeyDown={handleKeyDown}
                textareaRef={textareaRef}
                currentUser={currentUser}
                isResponding={isResponding}
                respondingTo={respondingTo}
                onMessageChange={setMessage}
                requestDirection={requestDirection}
                onRespondToRequest={onRespondToRequest}
            />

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
