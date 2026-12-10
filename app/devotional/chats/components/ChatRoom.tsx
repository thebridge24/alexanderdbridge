"use client";

import Image from "next/image";
import { BsSend } from "react-icons/bs";
import {
    useRef,
    useMemo,
    Fragment,
    useEffect,
    useCallback,
    useLayoutEffect,
} from "react";

import Drawer from "./Drawer";
import StateView from "./StateView";
import ChatLayout from "./ChatLayout";
import MessageBubble from "./MessageBubble";
import { MessageBubblesSkeleton } from "./Skeleton";

import type { ChatRoomProps } from "../types/props";
import {
    groupMessagesByDay,
    toMessageRequestChatMessage,
} from "../utils/messages";
import {
    useChatTheme,
    useChatMessages,
    useMessageRequest,
    useConversationRead,
} from "../hooks";

export default function ChatRoom({
    room,
    onClose,
    participants,
    onMessageSent,
    onConversationRead,
    onMessageRequestResolved,
}: ChatRoomProps) {
    const chatTheme = useChatTheme();
    const skipAutoScrollRef = useRef(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLElement>(null);
    const isGroup = room.type === "group";
    const chat = useChatMessages(
        room.id,
        !room.messageRequest,
        isGroup,
    );
    const previousScrollRef = useRef<{ height: number; top: number } | null>(null);

    const lastMessageId = chat.messages.length
        ? chat.messages[chat.messages.length - 1].id
        : null;
    const requestAction = useMessageRequest({
        requestId: room.messageRequest?.id,
        requesterId: room.messageRequest?.requesterId,
        targetId: room.messageRequest?.targetId,
        onResolved: onMessageRequestResolved,
    });
    const refreshChatInBackground = chat.refreshInBackground;
    const handleConversationRead = useCallback(() => {
        onConversationRead?.();
        refreshChatInBackground();
    }, [onConversationRead, refreshChatInBackground]);
    const readState = useConversationRead({
        conversationId: room.id,
        lastMessageId,
        status: chat.status,
        onRead: handleConversationRead,
        enabled: !room.messageRequest && chat.hasUnreadMessages,
    });
    const requestMessage = useMemo(
        () => toMessageRequestChatMessage(room),
        [room],
    );
    const visibleMessages = useMemo(() => {
        if (requestMessage) return [requestMessage];
        return room.messageRequest ? [] : chat.messages;
    }, [chat.messages, requestMessage, room.messageRequest]);
    const messageGroups = useMemo(
        () => groupMessagesByDay(visibleMessages),
        [visibleMessages],
    );
    const visibleMessageIds = JSON.stringify(
        visibleMessages.map((message) => message.id),
    );
    const sendMessage = chat.sendMessage;
    const handleSendMessage = useCallback(
        async (message: string) => {
            const sent = await sendMessage(message);
            if (sent) onMessageSent?.();
            return sent;
        },
        [onMessageSent, sendMessage],
    );

    const roomName = room.groupName ?? room.sender;

    useEffect(() => {
        if (skipAutoScrollRef.current) {
            skipAutoScrollRef.current = false;
            return;
        }

        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [visibleMessageIds]);

    useLayoutEffect(() => {
        const previousScroll = previousScrollRef.current;
        const container = messagesContainerRef.current;
        if (!previousScroll || !container) return;

        container.scrollTop =
            previousScroll.top + container.scrollHeight - previousScroll.height;
        previousScrollRef.current = null;
    }, [visibleMessages]);

    const handleLoadOlder = async () => {
        const container = messagesContainerRef.current;
        if (container) {
            previousScrollRef.current = {
                height: container.scrollHeight,
                top: container.scrollTop,
            };
        }
        skipAutoScrollRef.current = true;

        const loadedCount = await chat.loadOlder();
        if (loadedCount === 0) {
            previousScrollRef.current = null;
            skipAutoScrollRef.current = false;
        }
    };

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
                src={chatTheme}
                className="object-cover opacity-45"
                sizes="(max-width: 672px) 100vw, 672px"
            />

            <ChatLayout
                room={room}
                onClose={onClose}
                isSending={chat.isSending}
                participants={participants}
                onSendMessage={handleSendMessage}
                isResponding={requestAction.isResponding}
                respondingTo={requestAction.respondingTo}
                onRespondToRequest={requestAction.respond}
            >
                <main
                    ref={messagesContainerRef}
                    className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 py-5 space-y-4 scrollbar-none"
                >
                    {chat.sendError && (
                        <StateView
                            compact
                            status="error"
                            title="Message not sent"
                            description={chat.sendError}
                        />
                    )}
                    {requestAction.error && (
                        <StateView
                            compact
                            status="error"
                            title="Request not updated"
                            description={requestAction.error}
                        />
                    )}
                    {readState.error && (
                        <StateView
                            compact
                            status="error"
                            onRetry={readState.retry}
                            description={readState.error}
                            title="Conversation not marked as read"
                        />
                    )}
                    {room.messageRequest && visibleMessages.length === 0 ? (
                        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center">
                            <div className="size-14 rounded-full bg-neutral-900 grid place-items-center mb-3">
                                <BsSend
                                    size={22}
                                    className="text-neutral-600"
                                />
                            </div>

                            <h3 className="text-sm font-bold text-neutral-300">
                                Message request
                            </h3>

                            <p className="text-[11px] text-neutral-500 mt-1">
                                {room.sender} would like to start a conversation.
                            </p>
                        </div>
                    ) : visibleMessages.length === 0 &&
                        chat.status === "loading" ? (
                        <MessageBubblesSkeleton isGroup={isGroup} />
                    ) : visibleMessages.length === 0 &&
                        chat.status === "error" ? (
                        <StateView
                            status="error"
                            onRetry={chat.retry}
                            description={chat.error}
                        />
                    ) : visibleMessages.length === 0 ? (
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
                            {chat.status === "error" && (
                                <StateView
                                    compact
                                    status="error"
                                    onRetry={chat.retry}
                                    description={chat.error}
                                />
                            )}

                            {chat.olderError && (
                                <StateView
                                    compact
                                    status="error"
                                    description={chat.olderError}
                                    onRetry={() => void handleLoadOlder()}
                                />
                            )}

                            {chat.nextCursor && (
                                <button
                                    type="button"
                                    disabled={chat.isLoadingOlder}
                                    onClick={() => void handleLoadOlder()}
                                    className="mx-auto block rounded-full border border-neutral-800 px-4 py-2 text-[11px] text-neutral-300 transition-colors hover:bg-neutral-900 disabled:cursor-wait disabled:opacity-60"
                                >
                                    {chat.isLoadingOlder
                                        ? "Loading older messages..."
                                        : "Load older messages"}
                                </button>
                            )}

                            {messageGroups.map((group) => (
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
                                            previous &&
                                            previous.isMine === item.isMine &&
                                            (!isGroup ||
                                                previous.sender === item.sender),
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
            </ChatLayout>
        </Drawer>
    );
}
