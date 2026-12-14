"use client";

import Image from "next/image";
import { BsSend } from "react-icons/bs";
import { useMemo, Fragment, useCallback } from "react";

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
    useChatRoom,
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
    const isGroup = room.type === "group";
    const roomName = room.groupName ?? room.sender;
    const isRequestRoom = Boolean(room.messageRequest);

    const chat = useChatMessages(room.id, !isRequestRoom, isGroup);

    const requestAction = useMessageRequest({
        requestId: room.messageRequest?.id,
        onResolved: onMessageRequestResolved,
    });

    const { refreshInBackground } = chat;
    const lastMessageId = chat.messages.length
        ? chat.messages[chat.messages.length - 1].id
        : null;

    const handleConversationRead = useCallback(() => {
        onConversationRead?.();
        refreshInBackground();
    }, [onConversationRead, refreshInBackground]);

    const readState = useConversationRead({
        conversationId: room.id,
        lastMessageId,
        status: chat.status,
        onRead: handleConversationRead,
        enabled: !isRequestRoom,
        hasUnreadState: Boolean(
            chat.hasUnreadMessages || (room.unreadCount ?? 0) > 0,
        ),
    });

    const requestMessage = useMemo(
        () => toMessageRequestChatMessage(room),
        [room],
    );

    const visibleMessages = useMemo(() => {
        if (requestMessage) return [requestMessage];
        return isRequestRoom ? [] : chat.messages;
    }, [chat.messages, isRequestRoom, requestMessage]);

    const messageGroups = useMemo(
        () => groupMessagesByDay(visibleMessages),
        [visibleMessages],
    );

    const messageKey = useMemo(
        () => visibleMessages.map((m) => m.id).join(","),
        [visibleMessages],
    );

    const { messagesEndRef, messagesContainerRef, handleLoadOlder } =
        useChatRoom({
            messageKey,
            loadOlder: chat.loadOlder,
            messageCount: visibleMessages.length,
        });

    const handleSendMessage = useCallback(
        async (message: string) => {
            const sent = await chat.sendMessage(message);
            if (sent) onMessageSent?.();
            return sent;
        },
        [chat, onMessageSent],
    );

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
                currentUser={chat.currentUser}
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

                    {isRequestRoom && visibleMessages.length === 0 ? (
                        <StateView
                            status="empty"
                            title="Message request"
                            icon={<BsSend size={20} className="text-neutral-500" />}
                            description={`${room.sender} would like to start a conversation.`}
                        />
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
                        <StateView
                            status="empty"
                            title="Start a conversation"
                            description="Send a message to get things started."
                            icon={<BsSend size={20} className="text-neutral-500" />}
                        />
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
