"use client";

import { useEffect, useState } from "react";
import {
    useToaster,
    useChatPage,
    useChatPeople,
    useVisualViewport,
    useStartConversation,
} from "../hooks";

import {
    Header,
    NewChat,
    ChatFab,
    Toaster,
    ChatRoom,
    ChatList,
    GroupRow,
    StateView,
    ChatSearch,
} from "../components";

export default function Direct() {
    const [isNewOpen, setIsNewOpen] = useState(false);

    const page = useChatPage();
    const toaster = useToaster();
    const viewportStyle = useVisualViewport();
    const availablePeople = useChatPeople(isNewOpen);
    const startConversation = useStartConversation(page.onConversationStarted);

    const isRoomOpen = Boolean(page.selectedRoom);

    useEffect(() => {
        if (!isRoomOpen) return;

        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;

        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";

        return () => {
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
        };
    }, [isRoomOpen]);

    return (
        <div className="flex h-dvh flex-col overflow-hidden">
            <Toaster onDismiss={toaster.dismiss} toasts={toaster.toasts} />

            <Header
                heading="Bridge Chat"
                onRefreshClick={page.refresh}
                isRefreshing={page.dataStatus === "refreshing"}
                onSearchClick={() => page.setIsSearchOpen(true)}
            />

            {page.dataStatus === "error" ? (
                <StateView
                    status="error"
                    onRetry={page.retry}
                    description={page.error}
                />
            ) : (
                <div className="flex-1 overflow-y-auto overscroll-y-contain pb-24">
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
                        className="rounded-t-3xl border-t border-neutral-900"
                        emptyDescription="Your direct conversations will appear here."
                    />
                </div>
            )}

            <ChatFab type="direct" onAction={() => setIsNewOpen(true)} />

            <NewChat
                isOpen={isNewOpen}
                onStart={startConversation}
                error={availablePeople.error}
                onNotifyError={toaster.error}
                people={availablePeople.people}
                onRetry={availablePeople.retry}
                onNotifySuccess={toaster.success}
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
            />

            {page.selectedRoom && (
                <div
                    style={viewportStyle}
                    className="fixed inset-x-0 z-[10000] flex flex-col overflow-hidden bg-black"
                >
                    <ChatRoom
                        room={page.selectedRoom}
                        key={page.selectedRoom.id}
                        onNotifyError={toaster.error}
                        onNotifySuccess={toaster.success}
                        onMessageSent={page.refreshInBackground}
                        onClose={() => page.setSelectedRoom(null)}
                        onConversationRead={page.onConversationRead}
                        participants={page.selectedRoom.participants}
                        onMessageRequestResolved={page.onMessageRequestResolved}
                    />
                </div>
            )}
        </div>
    );
}
