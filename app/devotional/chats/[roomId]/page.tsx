"use client";

import { useParams, useRouter } from "next/navigation";

import { ChatRoom, StateView, Toaster } from "../components";
import {
    useChatPage,
    useToaster,
    useLockPageScroll,
    useVisualViewport,
} from "../hooks";

const CHATS_PATH = "/devotional/chats/direct";

/** A single conversation (direct chat, group or message request) shown as its own page. */
export default function ChatRoomPage() {
    const router = useRouter();
    const { roomId } = useParams<{ roomId: string }>();

    const page = useChatPage(roomId);
    const toaster = useToaster();
    const viewportStyle = useVisualViewport();
    useLockPageScroll();

    const room = page.searchItems.find((item) => item.id === roomId);

    return (
        <div style={viewportStyle} className="fixed inset-x-0 flex flex-col bg-black">
            <Toaster onDismiss={toaster.dismiss} toasts={toaster.toasts} />

            {room ? (
                <ChatRoom
                    room={room}
                    key={room.id}
                    participants={room.participants}
                    onNotifyError={toaster.error}
                    onNotifySuccess={toaster.success}
                    onClose={() => router.push(CHATS_PATH)}
                    onMessageSent={page.refreshInBackground}
                    onConversationRead={page.onConversationRead}
                    onMessageRequestResolved={page.onMessageRequestResolved}
                />
            ) : (
                <StateView
                    onRetry={page.retry}
                    description={page.error}
                    title={page.dataStatus === "ready" ? "Conversation not found" : undefined}
                    status={page.dataStatus === "ready" ? "empty" : page.dataStatus}
                />
            )}
        </div>
    );
}
