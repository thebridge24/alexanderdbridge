"use client";

import { useState } from "react";
import { useChatPage, useChatPeople } from "../hooks";
import { groupTiles, chatMessages, chatSearchItems } from "../data/data";

import {
    Header,
    ChatFab,
    NewGroup,
    ChatRoom,
    ChatList,
    StateView,
    ChatSearch,
} from "../components";

const roomIds = groupTiles.map((group) => group.roomId);

export default function Groups() {
    const [isNewOpen, setIsNewOpen] = useState(false);

    const availablePeople = useChatPeople(isNewOpen);

    const page = useChatPage({
        roomIds,
        searchItems: chatSearchItems,
        errorMessage: "Missing mock group room data for",
    });

    const visibleGroups = groupTiles.filter(
        (group) => !page.hiddenRoomIds.has(group.roomId)
    );

    const groupChats = visibleGroups.map((group) => ({
        id: group.id,
        roomId: group.roomId,
        sender: group.sender,
        unread: group.unread,
        avatar: group.avatar,
        groupName: group.name,
        message: group.lastMessage,
        isRead: group.unread === 0,
        timestamp: new Date("2026-11-21T11:50:00"),
    }));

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
                    items={groupChats}
                    isLoading={page.isLoading}
                    emptyTitle="No groups yet"
                    onSelect={page.selectRoomById}
                    loadingTitle="Loading groups..."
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
                items={page.visibleSearchItems}
                onClose={() => page.setIsSearchOpen(false)}
                isRefreshing={page.dataStatus === "refreshing"}
            />

            {page.selectedRoom && (
                <ChatRoom
                    room={page.selectedRoom}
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
