"use client";

import { useState } from "react";
import { chatMessages } from "../data/data";
import { useChatPage, useChatPeople } from "../hooks";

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

export default function Direct() {
    const [isNewOpen, setIsNewOpen] = useState(false);

    const page = useChatPage();
    const availablePeople = useChatPeople(isNewOpen);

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
                        groups={page.groupTiles}
                        isLoading={page.isLoading}
                        onSelect={page.selectRoomById}
                    />

                    <ChatList
                        items={page.directChats}
                        emptyTitle="No chats yet"
                        isLoading={page.isLoading}
                        onSelect={page.selectRoomById}
                        isRefreshing={page.dataStatus === "refreshing"}
                        className="rounded-t-3xl border border-neutral-900"
                        emptyDescription="Your direct conversations will appear here."
                    />
                </>
            )}

            <ChatFab type="direct" onAction={() => setIsNewOpen(true)} />

            <NewChat
                isOpen={isNewOpen}
                error={availablePeople.error}
                people={availablePeople.people}
                onRetry={availablePeople.retry}
                isLoading={availablePeople.isLoading}
                onClose={() => setIsNewOpen(false)}
                onStart={() => {
                    throw new Error(
                        "New chats are temporarily unavailable. Please try again later.",
                    );
                }}
            />

            <ChatSearch
                onRetry={page.retry}
                error={page.dataError}
                items={page.searchItems}
                isOpen={page.isSearchOpen}
                onSelect={page.selectChat}
                isLoading={page.isLoading}
                placeholder="Search chats or groups..."
                onClose={() => page.setIsSearchOpen(false)}
                isRefreshing={page.dataStatus === "refreshing"}
            />

            {page.selectedRoom && (
                <ChatRoom
                    room={page.selectedRoom}
                    onClose={() => page.setSelectedRoom(null)}
                    participants={page.selectedRoom.participants}
                    onSendMessage={(message) => console.log("Sending:", message)}
                    messages={chatMessages.filter(
                        (message) => message.roomId === page.selectedRoom!.id
                    )}
                />
            )}
        </div>
    );
}
