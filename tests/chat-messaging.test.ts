import { test } from "node:test";
import assert from "node:assert/strict";

import { createChatGroup } from "../app/devotional/chats/api/groups";
import { respondToMessageRequest } from "../app/devotional/chats/api/requests";
import {
    toChatMessage,
    groupMessagesByDay,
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
            { id: "member-id", displayName: "Member", avatarUrl: null },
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
            { id: "member-id", displayName: "Member", avatarUrl: null },
            { id: "user-id", displayName: "You", avatarUrl: null },
        ],
    };

    assert.equal(toChatTile(directSummary).isRead, false);
    assert.equal(
        toSearchItem(directSummary).sender,
        directSummary.otherParticipant.displayName,
    );
    assert.equal(toGroupChatTile(groupSummary).isRead, false);
    assert.equal(toGroupChatTile(groupSummary).avatar, groupSummary.avatarUrl);
    assert.equal(toSearchItem(groupSummary).avatar, groupSummary.avatarUrl);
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
            { id: "member-id", displayName: "Member", avatarUrl: null },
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
    assert.equal(body.get("name"), "Study group");
    assert.equal(body.get("description"), "Weekly study");
    assert.equal(body.get("memberIds"), '["member-id"]');
    assert.equal(body.get("visibility"), "private");
    assert.equal(body.get("avatar"), avatar);
    assert.equal(
        (requestInit?.headers as Record<string, string>)["Content-Type"],
        undefined,
    );
});
