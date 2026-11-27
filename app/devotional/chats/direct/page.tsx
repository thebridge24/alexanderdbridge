"use client";

import { useState } from "react";
import { useChatPage, useChatPeople } from "../hooks";

import {
    chatTiles,
    groupTiles,
    chatPeople,
    chatMessages,
    chatSearchItems
} from "../data/data";

import {
    Header,
    NewChat,
    ChatFab,
    ChatRoom,
    ChatList,
    GroupRow,
    StateView,
    ChatSearch,
} from "../components";

const roomIds = [
    ...chatTiles.map((chat) => chat.roomId),
    ...groupTiles.map((group) => group.roomId),
];

export default function Direct() {
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);

    const availablePeople = useChatPeople(isNewChatOpen);

    const page = useChatPage({
        roomIds,
        searchItems: chatSearchItems,
        errorMessage: "Missing mock chat room data for",
    });
    const mockPeople =
        process.env.NODE_ENV !== "production" &&
            !availablePeople.people?.length
            ? chatPeople
            : undefined;

    const visibleChats = chatTiles.filter(
        (chat) => !page.hiddenRoomIds.has(chat.roomId)
    );

    const visibleGroups = groupTiles.filter(
        (group) => !page.hiddenRoomIds.has(group.roomId)
    );

    return (
        <div>
            <Header
                heading="Bridge Chat"
                onRefreshClick={page.refresh}
                isRefreshing={page.dataStatus === "refreshing"}
                onSearchClick={() => page.setIsSearchOpen(true)}
            />

            {page.dataStatus === "refreshing" && (
                <StateView
                    compact
                    status="refreshing"
                    title="Refreshing chats..."
                />
            )}

            {page.dataStatus === "error" ? (
                <StateView
                    status="error"
                    onRetry={page.retry}
                    description={page.dataError}
                />
            ) : (
                <>
                    <GroupRow
                        groups={visibleGroups}
                        isLoading={page.isLoading}
                        onSelect={page.selectRoomById}
                    />

                    <ChatList
                        items={visibleChats}
                        emptyTitle="No chats yet"
                        isLoading={page.isLoading}
                        onSelect={page.selectRoomById}
                        isRefreshing={page.dataStatus === "refreshing"}
                        className="rounded-t-3xl border border-neutral-900"
                        emptyDescription="Your direct conversations will appear here."
                    />
                </>
            )}

            <ChatFab type="direct" onAction={() => setIsNewChatOpen(true)} />

            <NewChat
                isOpen={isNewChatOpen}
                mockPeople={mockPeople}
                error={availablePeople.error}
                people={availablePeople.people}
                onRetry={availablePeople.retry}
                isLoading={availablePeople.isLoading}
                onClose={() => setIsNewChatOpen(false)}
                currentUser={availablePeople.currentUser}
                onStart={() => {
                    throw new Error(
                        "New chats are temporarily unavailable. Please try again later.",
                    );
                }}
            />

            <ChatSearch
                onRetry={page.retry}
                error={page.dataError}
                isOpen={page.isSearchOpen}
                isLoading={page.isLoading}
                onSelect={page.selectChat}
                items={page.visibleSearchItems}
                onClose={() => page.setIsSearchOpen(false)}
                isRefreshing={page.dataStatus === "refreshing"}
            />

            {page.selectedRoom && (
                <ChatRoom
                    room={page.selectedRoom}
                    onRoomAction={page.handleRoomAction}
                    onClose={() => page.setSelectedRoom(null)}
                    onSendMessage={(message) => console.log("Sending:", message)}
                    messages={chatMessages.filter(
                        (message) => message.roomId === page.selectedRoom!.id
                    )}
                    participants={groupTiles.find(
                        (group) => group.roomId === page.selectedRoom?.id
                    )?.participants}
                />
            )}
        </div>
    );
}
