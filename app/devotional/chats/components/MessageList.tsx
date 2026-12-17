"use client";

import { Fragment } from "react";
import type { RefObject } from "react";
import { BsSend } from "react-icons/bs";

import StateView from "./StateView";
import MessageBubble from "./MessageBubble";
import { MessageBubblesSkeleton } from "./Skeleton";

import type { ChatMessage } from "../types/types";
import type { ChatDataStatus } from "../types/types";
import { groupMessagesByDay } from "../utils/messages";

interface MessageListProps {
    messages: ChatMessage[];
    groups: ReturnType<typeof groupMessagesByDay>;
    isGroup: boolean;
    isRequestRoom: boolean;
    sender: string;
    status: ChatDataStatus;
    error?: string;
    nextCursor: string | null;
    isLoadingOlder: boolean;
    onRetry: () => void;
    onLoadOlder: () => void;
    onMessagesScroll: () => void;
    messagesEndRef: RefObject<HTMLDivElement | null>;
    messagesContainerRef: RefObject<HTMLElement | null>;
}

export default function MessageList({
    error,
    sender,
    status,
    groups,
    isGroup,
    onRetry,
    messages,
    nextCursor,
    onLoadOlder,
    isRequestRoom,
    isLoadingOlder,
    messagesEndRef,
    onMessagesScroll,
    messagesContainerRef,
}: MessageListProps) {
    return (
        <main
            ref={messagesContainerRef}
            onScroll={onMessagesScroll}
            className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 py-5 space-y-4 scrollbar-none"
        >
            {isRequestRoom && messages.length === 0 ? (
                <StateView
                    status="empty"
                    title="Message request"
                    icon={<BsSend size={20} className="text-neutral-500" />}
                    description={`${sender} would like to start a conversation.`}
                />
            ) : messages.length === 0 && status === "loading" ? (
                <MessageBubblesSkeleton isGroup={isGroup} />
            ) : messages.length === 0 && status === "error" ? (
                <StateView
                    status="error"
                    onRetry={onRetry}
                    description={error}
                />
            ) : messages.length === 0 ? (
                <StateView
                    status="empty"
                    title="Start a conversation"
                    description="Send a message to get things started."
                    icon={<BsSend size={20} className="text-neutral-500" />}
                />
            ) : (
                <>
                    {nextCursor && (
                        <button
                            type="button"
                            onClick={onLoadOlder}
                            disabled={isLoadingOlder}
                            className="mx-auto block rounded-full border border-neutral-800 px-4 py-2 text-[11px] text-neutral-300 transition-colors hover:bg-neutral-900 disabled:cursor-wait disabled:opacity-60"
                        >
                            {isLoadingOlder
                                ? "Loading older messages..."
                                : "Load older messages"}
                        </button>
                    )}

                    {groups.map((group) => (
                        <Fragment key={group.key}>
                            <div className="flex justify-center">
                                <time
                                    dateTime={group.date.toISOString()}
                                    className="rounded-full border border-neutral-800 bg-neutral-950/85 px-3 py-1 text-[10px] font-medium text-neutral-300"
                                >
                                    {group.label}
                                </time>
                            </div>
                            {group.messages.map((item, index) => {
                                const previous = group.messages[index - 1];
                                const isGrouped = Boolean(
                                    previous && previous.isMine === item.isMine &&
                                    (!isGroup || previous.sender === item.sender),
                                );

                                return (
                                    <MessageBubble
                                        message={item}
                                        isGroup={isGroup}
                                        isGrouped={isGrouped}
                                        key={item.clientId ?? item.id}
                                    />
                                );
                            })}
                        </Fragment>
                    ))}
                </>
            )}

            <div ref={messagesEndRef} />
        </main>
    );
}
