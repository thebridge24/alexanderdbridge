"use client";

import { useState } from "react";
import { useChatPage } from "../hooks";

import { chatTiles, groupTiles, chatMessages, chatSearchItems } from "../data/data";

import {
    Header,
    ChatFab,
    ChatRoom,
    ChatList,
    GroupRow,
    StateView,
    ChatSearch,
    BottomSheet,
} from "../components";

const roomIds = [
    ...chatTiles.map((chat) => chat.roomId),
    ...groupTiles.map((group) => group.roomId),
];

export default function Direct() {
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);

    const page = useChatPage({
        roomIds,
        searchItems: chatSearchItems,
        errorMessage: "Missing mock chat room data for",
    });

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

            <ChatFab
                type="direct"
                onAction={() => setIsNewChatOpen(true)}
            />

            <BottomSheet
                className="max-w-2xl"
                isOpen={isNewChatOpen}
                ariaLabel="Start a new chat"
                onClose={() => setIsNewChatOpen(false)}
            >
                Hello
            </BottomSheet>

            <ChatSearch
                onRetry={page.retry}
                isOpen={page.isSearchOpen}
                isLoading={page.isLoading}
                onSelect={page.selectChat}
                items={page.visibleSearchItems}
                onClose={() => page.setIsSearchOpen(false)}
                isRefreshing={page.dataStatus === "refreshing"}
                error={page.dataError ?? "Couldn't load conversations."}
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
                />
            )}
        </div>
    );
}
