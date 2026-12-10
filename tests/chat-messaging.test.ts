import { test } from "node:test";
import assert from "node:assert/strict";

import { createChatGroup } from "../app/devotional/chats/api/groups";
import { getChatRealtimeChannelName } from "../app/devotional/chats/api/realtime";
import { cacheSentChatMessage } from "../app/devotional/chats/api/cache";
import { respondToMessageRequest } from "../app/devotional/chats/api/requests";
import {
    toChatMessage,
    groupMessagesByDay,
    replacePendingChatMessage,
} from "../app/devotional/chats/utils/messages";
import {
    sendConversationMessage,
    fetchConversationMessages,
} from "../app/devotional/chats/api/messages";
import {
    toChatTile,
    toSearchItem,
    toGroupChatTile,
} from "../app/devotional/chats/utils/conversations";
import {
    toMessageRequestSearchItem,
    toMessageRequestTile,
} from "../app/devotional/chats/utils/requests";
import type {
    DirectConversationSummary,
    PrivateGroupConversationSummary,
} from "../app/devotional/chats/types/api";

const message = {
    id: "message-id",
    conversationId: "conversation-id",
    senderId: "user-id",
    body: "Hello",
    createdAt: "2026-12-08T09:00:00.000Z",
    editedAt: null,
    isDeleted: false,
    isRead: true,
    readByCount: 1,
    recipientCount: 1,
    sender: {
        id: "user-id",
        displayName: "Test User",
        avatarUrl: null,
        verificationTier: null,
    },
};

const conversation = {
    id: "conversation-id",
    type: "direct",
    createdAt: "2026-12-08T09:00:00.000Z",
    updatedAt: "2026-12-08T09:00:00.000Z",
    lastMessage: null,
    unreadCount: 0,
    otherParticipant: {
        id: "requester-id",
        displayName: "Requester",
        avatarUrl: null,
        verificationTier: null,
    },
};

test("sending a chat message posts the body to its conversation", async (t) => {
    let requestUrl = "";
    let requestInit: RequestInit | undefined;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
        requestUrl = String(input);
        requestInit = init;
        return new Response(JSON.stringify({ success: true, data: message }), {
            status: 201,
            headers: { "Content-Type": "application/json" },
        });
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const result = await sendConversationMessage(
        "conversation-id",
        "Hello",
        "access-token",
        new AbortController().signal,
    );

    assert.equal(requestUrl, "/api/chat/conversations/conversation-id/messages");
    assert.equal(requestInit?.method, "POST");
    assert.equal(
        (requestInit?.headers as Record<string, string>).Authorization,
        "Bearer access-token",
    );
    assert.deepEqual(JSON.parse(String(requestInit?.body)), { body: "Hello" });
    assert.equal(result.id, "message-id");
});

test("accepting and rejecting requests use the backend response contract", async (t) => {
    const calls: Array<{ url: string; status: string }> = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
        const status = JSON.parse(String(init?.body)).status as string;
        calls.push({ url: String(input), status });
        return status === "accepted"
            ? new Response(
                JSON.stringify({ success: true, data: conversation }),
                { headers: { "Content-Type": "application/json" } },
            )
            : new Response(
                JSON.stringify({ success: true, message: "Message request rejected." }),
                { headers: { "Content-Type": "application/json" } },
            );
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const accepted = await respondToMessageRequest(
        "request-id",
        "accepted",
        "access-token",
        new AbortController().signal,
    );
    const rejected = await respondToMessageRequest(
        "request-id",
        "rejected",
        "access-token",
        new AbortController().signal,
    );

    assert.equal(accepted?.id, "conversation-id");
    assert.equal(rejected, null);
    assert.deepEqual(calls, [
        { url: "/api/chat/requests/request-id", status: "accepted" },
        { url: "/api/chat/requests/request-id", status: "rejected" },
    ]);
});

test("creating a group posts the backend group payload", async (t) => {
    const group = {
        id: "group-id",
        type: "group",
        createdAt: "2026-12-08T09:00:00.000Z",
        updatedAt: "2026-12-08T09:00:00.000Z",
        unreadCount: 0,
        lastMessage: null,
        name: "Study group",
        avatarUrl: null,
        participantCount: 2,
        visibility: "private",
        participants: [
            {
                id: "member-id",
                displayName: "Member",
                avatarUrl: null,
                verificationTier: null,
            },
        ],
    };
    const originalFetch = globalThis.fetch;
    let requestBody = "";
    globalThis.fetch = async (_input, init) => {
        requestBody = String(init?.body);
        return new Response(JSON.stringify({ success: true, data: group }), {
            status: 201,
            headers: { "Content-Type": "application/json" },
        });
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const result = await createChatGroup(
        {
            name: "Study group",
            description: "Weekly study",
            memberIds: ["member-id"],
            visibility: "private",
            avatar: null,
        },
        "access-token",
        new AbortController().signal,
    );

    assert.equal(result.id, "group-id");
    assert.deepEqual(JSON.parse(requestBody), {
        name: "Study group",
        description: "Weekly study",
        memberIds: ["member-id"],
        visibility: "private",
    });
});

test("message pages send the cursor using the backend before parameter", async (t) => {
    const originalFetch = globalThis.fetch;
    let requestUrl = "";
    globalThis.fetch = async (input) => {
        requestUrl = String(input);
        return new Response(
            JSON.stringify({
                success: true,
                data: { items: [message], nextCursor: null },
            }),
            { headers: { "Content-Type": "application/json" } },
        );
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const result = await fetchConversationMessages(
        "conversation-id",
        "access-token",
        new AbortController().signal,
        "2026-12-08T08%3A00%3A00.000Z~older-id",
    );

    const url = new URL(requestUrl, "http://localhost");
    assert.equal(url.searchParams.get("limit"), "50");
    assert.equal(url.searchParams.get("before"), "2026-12-08T08%3A00%3A00.000Z~older-id");
    assert.equal(url.searchParams.has("cursor"), false);
    assert.equal(result.items[0].isRead, true);
});

test("message bubbles use the backend isRead value", () => {
    const readMessage = toChatMessage(message, "user-id");
    const unreadMessage = toChatMessage(
        { ...message, isRead: false, readByCount: 0 },
        "user-id",
    );

    assert.equal(readMessage.deliveryStatus, "read");
    assert.equal(unreadMessage.deliveryStatus, "sent");
});

test("sent messages replace pending cache entries without changing the client key", () => {
    const serverMessage = {
        id: "server-message-id",
        roomId: "conversation-id",
        sender: "You",
        content: "Hello",
        isMine: true,
        timestamp: new Date("2026-12-08T09:00:00.000Z"),
        deliveryStatus: "sent" as const,
    };

    const result = cacheSentChatMessage(
        "cache-user",
        "cache-conversation",
        serverMessage,
        "pending-id",
    );

    assert.equal(result.messages.length, 1);
    assert.equal(result.messages[0].id, "server-message-id");
    assert.equal(result.messages[0].clientId, "pending-id");
});

test("concurrent send responses dedupe server messages and keep chronological order", () => {
    const firstPending = {
        id: "pending:first",
        roomId: "conversation-id",
        sender: "You",
        content: "First",
        isMine: true,
        timestamp: new Date("2026-12-08T09:00:00.000Z"),
        deliveryStatus: "sending" as const,
    };
    const secondPending = {
        id: "pending:second",
        roomId: "conversation-id",
        sender: "You",
        content: "Second",
        isMine: true,
        timestamp: new Date("2026-12-08T09:00:01.000Z"),
        deliveryStatus: "sending" as const,
    };
    const firstServer = {
        ...firstPending,
        id: "server:first",
        timestamp: new Date("2026-12-08T09:00:02.000Z"),
        deliveryStatus: "sent" as const,
    };
    const secondServer = {
        ...secondPending,
        id: "server:second",
        timestamp: new Date("2026-12-08T09:00:03.000Z"),
        deliveryStatus: "sent" as const,
    };

    let messages = [firstPending, secondPending];
    messages = replacePendingChatMessage(
        messages,
        "pending:second",
        secondServer,
    );
    messages = replacePendingChatMessage(
        messages,
        "pending:first",
        firstServer,
    );
    messages = replacePendingChatMessage(
        messages,
        "pending:first",
        firstServer,
    );

    assert.deepEqual(
        messages.map((item) => item.id),
        ["server:first", "server:second"],
    );
    assert.equal(messages[0].clientId, "pending:first");
    assert.equal(messages[1].clientId, "pending:second");
});

test("realtime channel names separate directory and conversation subscriptions", () => {
    assert.equal(
        getChatRealtimeChannelName("user-id"),
        "chat:directory:user-id",
    );
    assert.equal(
        getChatRealtimeChannelName("user-id", "conversation-id"),
        "chat:conversation:conversation-id",
    );
});

test("messages are grouped under local Today, Yesterday, and date headings", () => {
    const messages = [
        new Date(2026, 11, 7, 9),
        new Date(2026, 11, 8, 9),
        new Date(2026, 11, 9, 9),
        new Date(2026, 11, 9, 11),
    ].map((timestamp, index) => ({
        id: `message-${index}`,
        roomId: "conversation-id",
        sender: "Test User",
        content: "Hello",
        isMine: false,
        timestamp,
    }));

    const groups = groupMessagesByDay(messages, new Date(2026, 11, 9, 12));

    assert.equal(groups.length, 3);
    assert.match(groups[0].label, /December 7/);
    assert.equal(groups[1].label, "Yesterday");
    assert.equal(groups[2].label, "Today");
    assert.equal(groups[2].messages.length, 2);
});

test("conversation tiles use backend read receipts and group avatar URLs", () => {
    const directSummary: DirectConversationSummary = {
        ...conversation,
        lastMessage: {
            id: "last-message",
            body: "Latest",
            senderId: "user-id",
            createdAt: "2026-12-08T09:00:00.000Z",
            isRead: false,
            readByCount: 0,
            recipientCount: 1,
        },
    };
    const groupSummary: PrivateGroupConversationSummary = {
        id: "group-id",
        type: "group",
        createdAt: "2026-12-08T09:00:00.000Z",
        updatedAt: "2026-12-08T09:00:00.000Z",
        unreadCount: 0,
        lastMessage: {
            id: "group-message",
            body: "Latest group message",
            senderId: "member-id",
            createdAt: "2026-12-08T09:00:00.000Z",
            isRead: false,
            readByCount: 0,
            recipientCount: 2,
        },
        name: "Study group",
        avatarUrl: "https://example.supabase.co/storage/v1/object/public/chat-group-avatars/group.png",
        participantCount: 2,
        visibility: "private",
        participants: [
            {
                id: "member-id",
                displayName: "Member",
                avatarUrl: null,
                verificationTier: null,
            },
            {
                id: "user-id",
                displayName: "You",
                avatarUrl: null,
                verificationTier: null,
            },
        ],
    };

    const directTile = toChatTile(directSummary, "user-id");
    assert.equal(directTile.isRead, false);
    assert.equal(directTile.isLastMessageMine, true);
    assert.equal(
        toSearchItem(directSummary).sender,
        directSummary.otherParticipant.displayName,
    );
    const groupTile = toGroupChatTile(groupSummary, "user-id");
    assert.equal(groupTile.isRead, false);
    assert.equal(groupTile.avatar, groupSummary.avatarUrl);
    assert.equal(groupTile.isLastMessageMine, false);
    assert.equal(toSearchItem(groupSummary).avatar, groupSummary.avatarUrl);
});

test("sent requests use the target person and expose sent direction", () => {
    const request = {
        id: "request-id",
        requesterId: "user-id",
        targetId: "target-id",
        status: "pending" as const,
        createdAt: "2026-12-08T09:00:00.000Z",
        updatedAt: "2026-12-08T09:00:00.000Z",
        openingLine: "Hi there",
        requester: {
            id: "user-id",
            displayName: "You",
            avatarUrl: null,
            verificationTier: null,
        },
        target: {
            id: "target-id",
            displayName: "Target Person",
            avatarUrl: "https://example.com/avatar.png",
            verificationTier: "supporter",
        },
    };

    const searchItem = toMessageRequestSearchItem(request, "user-id");
    const tile = toMessageRequestTile(request, "user-id");

    assert.equal(searchItem.sender, "Target Person");
    assert.equal(searchItem.messageRequest?.direction, "sent");
    assert.equal(searchItem.unreadCount, 0);
    assert.equal(tile.sender, "Target Person");
    assert.equal(tile.isLastMessageMine, true);
});

test("creating a group with an avatar sends multipart fields without overriding its boundary", async (t) => {
    const group = {
        id: "group-id",
        type: "group",
        createdAt: "2026-12-08T09:00:00.000Z",
        updatedAt: "2026-12-08T09:00:00.000Z",
        unreadCount: 0,
        lastMessage: null,
        name: "Study group",
        avatarUrl: "https://example.supabase.co/storage/v1/object/public/chat-group-avatars/group.png",
        participantCount: 2,
        visibility: "private",
        participants: [
            {
                id: "member-id",
                displayName: "Member",
                avatarUrl: null,
                verificationTier: null,
            },
        ],
    };
    const originalFetch = globalThis.fetch;
    let requestInit: RequestInit | undefined;
    globalThis.fetch = async (_input, init) => {
        requestInit = init;
        return new Response(JSON.stringify({ success: true, data: group }), {
            status: 201,
            headers: { "Content-Type": "application/json" },
        });
    };
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const avatar = new File(["image"], "group.png", { type: "image/png" });
    const result = await createChatGroup(
        {
            name: "Study group",
            description: "Weekly study",
            memberIds: ["member-id"],
            visibility: "private",
            avatar,
        },
        "access-token",
        new AbortController().signal,
    );

    assert.equal(result.avatarUrl, group.avatarUrl);
    const body = requestInit?.body;
    assert.ok(body instanceof FormData);
    assert.equal(body?.get("name"), "Study group");
    assert.equal(body?.get("description"), "Weekly study");
    assert.equal(body?.get("memberIds"), '["member-id"]');
    assert.equal(body?.get("visibility"), "private");
    assert.equal(body?.get("avatar"), avatar);
    assert.equal(
        (requestInit?.headers as Record<string, string>)["Content-Type"],
        undefined,
    );
});
