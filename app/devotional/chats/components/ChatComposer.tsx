"use client";

import { IoSend } from "react-icons/io5";
import type { KeyboardEvent, RefObject, SubmitEvent } from "react";

import Avatar from "./Avatar";
import type { Person } from "../types/types";
import Preloader from "@/app/components/ui/Preloader";
import type { MessageRequestResponse } from "../types/api";

interface ChatComposerProps {
    message: string;
    currentUser?: Person;
    isResponding?: boolean;
    requestDirection?: "sent" | "received";
    onMessageChange: (message: string) => void;
    respondingTo?: MessageRequestResponse | null;
    onSend: (event: SubmitEvent<HTMLFormElement>) => void;
    textareaRef: RefObject<HTMLTextAreaElement | null>;
    onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
    onRespondToRequest: (status: MessageRequestResponse) => Promise<boolean>;
}

export default function ChatComposer({
    onSend,
    message,
    onKeyDown,
    textareaRef,
    currentUser,
    respondingTo,
    onMessageChange,
    requestDirection,
    onRespondToRequest,
    isResponding = false,
}: ChatComposerProps) {
    return (
        <footer className="relative z-20 shrink-0 p-3">
            {requestDirection === "sent" ? (
                <div className="flex h-11 items-center justify-center rounded-full border border-neutral-800 bg-neutral-950 px-4 text-center">
                    <span className="text-sm font-medium text-neutral-300">
                        Message request sent
                    </span>
                </div>
            ) : requestDirection === "received" ? (
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        disabled={isResponding}
                        aria-label="Reject message request"
                        onClick={() => void onRespondToRequest("rejected")}
                        className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-neutral-700 bg-neutral-950 text-sm font-semibold text-neutral-200 transition-colors hover:bg-neutral-900 disabled:cursor-wait disabled:opacity-60"
                    >
                        {respondingTo === "rejected" ? (<Preloader size="sm" />) : ("Reject")}
                    </button>

                    <button
                        type="button"
                        disabled={isResponding}
                        aria-label="Accept message request"
                        onClick={() => void onRespondToRequest("accepted")}
                        className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#800020] text-sm font-semibold text-white transition-colors hover:bg-red-900 disabled:cursor-wait disabled:opacity-60"
                    >
                        {respondingTo === "accepted" ? (<Preloader size="sm" />) : ("Accept")}
                    </button>
                </div>
            ) : (
                <form onSubmit={onSend} className="flex items-end gap-2">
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
                            onKeyDown={onKeyDown}
                            placeholder="Write a message... (Ctrl+Enter to send)"
                            onChange={(event) => onMessageChange(event.target.value)}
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
    );
}
