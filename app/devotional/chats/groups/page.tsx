"use client";

import { useState } from "react";
import { useChatPage, useChatPeople } from "../hooks";

import {
    Header,
    ChatFab,
    NewGroup,
    ChatRoom,
    ChatList,
    StateView,
    ChatSearch,
} from "../components";

export default function Groups() {
    const [isNewOpen, setIsNewOpen] = useState(false);

    const page = useChatPage();
    const availablePeople = useChatPeople(isNewOpen);

    return (
        <div>
            <Header
                back
                heading="Groups"
                onRefreshClick={page.refresh}
                isRefreshing={page.dataStatus === "refreshing"}
                onSearchClick={() => page.setIsSearchOpen(true)}
            />

            {page.dataStatus === "refreshing" && (
                <StateView
                    compact
                    status="refreshing"
                    title="Refreshing groups..."
                />
            )}

            {page.dataStatus === "error" ? (
                <StateView
                    status="error"
                    onRetry={page.retry}
                    description={page.dataError}
                />
            ) : (
                <ChatList
                    className="mt-4"
                    items={page.groupChats}
                    isLoading={page.isLoading}
                    emptyTitle="No groups yet"
                    onSelect={page.selectRoomById}
                    isRefreshing={page.dataStatus === "refreshing"}
                    emptyDescription="Groups you join will appear here."
                />
            )}

            <ChatFab type="group" onAction={() => setIsNewOpen(true)} />

            <NewGroup
                isOpen={isNewOpen}
                error={availablePeople.error}
                onRetry={availablePeople.retry}
                members={availablePeople.members}
                onClose={() => setIsNewOpen(false)}
                isLoading={availablePeople.isLoading}
                currentUser={availablePeople.currentUser}
                onCreate={() => {
                    throw new Error(
                        "Group creation is not connected to a group-creation flow yet.",
                    );
                }}
            />

            <ChatSearch
                onRetry={page.retry}
                error={page.dataError}
                isOpen={page.isSearchOpen}
                isLoading={page.isLoading}
                onSelect={page.selectChat}
                placeholder="Search groups..."
                onClose={() => page.setIsSearchOpen(false)}
                isRefreshing={page.dataStatus === "refreshing"}
                items={page.searchItems.filter((item) => item.type === "group")}
            />

            {page.selectedRoom && (
                <ChatRoom
                    room={page.selectedRoom}
                    key={page.selectedRoom.id}
                    onMessageSent={page.refresh}
                    onClose={() => page.setSelectedRoom(null)}
                    participants={page.selectedRoom.participants}
                    onConversationRead={() =>
                        page.onConversationRead(page.selectedRoom!.id)
                    }
                />
            )}
        </div>
    );
}
