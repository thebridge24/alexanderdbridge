"use client";

import { useState } from "react";
import {
    useChatPage,
    useChatPeople,
    useStartConversation,
} from "../hooks";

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
    const startConversation = useStartConversation(page.onConversationStarted);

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
                    description={page.error}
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
                        className="rounded-t-3xl border-t border-neutral-900"
                        emptyDescription="Your direct conversations will appear here."
                    />
                </>
            )}

            <ChatFab type="direct" onAction={() => setIsNewOpen(true)} />

            <NewChat
                isOpen={isNewOpen}
                onStart={startConversation}
                error={availablePeople.error}
                people={availablePeople.people}
                onRetry={availablePeople.retry}
                onClose={() => setIsNewOpen(false)}
                isLoading={availablePeople.isLoading}
            />

            <ChatSearch
                error={page.error}
                onRetry={page.retry}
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
                    key={page.selectedRoom.id}
                    onMessageSent={page.refreshInBackground}
                    onClose={() => page.setSelectedRoom(null)}
                    participants={page.selectedRoom.participants}
                    onMessageRequestResolved={page.onMessageRequestResolved}
                    onConversationRead={() =>
                        page.onConversationRead(page.selectedRoom!.id)
                    }
                />
            )}
        </div>
    );
}
