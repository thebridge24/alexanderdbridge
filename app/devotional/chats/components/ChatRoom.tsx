"use client";

import Image from "next/image";
import { useMemo, useCallback } from "react";

import Drawer from "./Drawer";
import ChatLayout from "./ChatLayout";
import MessageList from "./MessageList";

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
    onNotifyError,
    onNotifySuccess,
    onConversationRead,
    onMessageRequestResolved,
}: ChatRoomProps) {
    const chatTheme = useChatTheme();
    const isGroup = room.type === "group";
    const roomName = room.groupName ?? room.sender;
    const isRequestRoom = Boolean(room.messageRequest);

    const chat = useChatMessages(room.id, !isRequestRoom, isGroup, onNotifyError);

    useConversationRead({
        conversationId: room.id,
        lastMessageId: chat.messages.at(-1)?.id ?? null,
        enabled: !isRequestRoom,
        status: chat.status,
        onRead: () => onConversationRead?.(room.id),
        onError: onNotifyError,
    });

    const requestAction = useMessageRequest({
        requestId: room.messageRequest?.id,
        onResolved: onMessageRequestResolved,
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

    const {
        messagesEndRef,
        messagesContainerRef,
        handleLoadOlder,
        handleMessagesScroll,
    } = useChatRoom({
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
                participants={participants}
                onNotifyError={onNotifyError}
                currentUser={chat.currentUser}
                onSendMessage={handleSendMessage}
                onNotifySuccess={onNotifySuccess}
                isResponding={requestAction.isResponding}
                respondingTo={requestAction.respondingTo}
                onRespondToRequest={requestAction.respond}
            >
                <MessageList
                    isGroup={isGroup}
                    error={chat.error}
                    sender={room.sender}
                    status={chat.status}
                    onRetry={chat.retry}
                    groups={messageGroups}
                    messages={visibleMessages}
                    nextCursor={chat.nextCursor}
                    isRequestRoom={isRequestRoom}
                    messagesEndRef={messagesEndRef}
                    isLoadingOlder={chat.isLoadingOlder}
                    onMessagesScroll={handleMessagesScroll}
                    onLoadOlder={() => void handleLoadOlder()}
                    messagesContainerRef={messagesContainerRef}
                />
            </ChatLayout>
        </Drawer>
    );
}
