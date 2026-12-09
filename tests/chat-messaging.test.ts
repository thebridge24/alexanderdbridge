import { test } from "node:test";
import assert from "node:assert/strict";

import { sendConversationMessage } from "../app/devotional/chats/api/messages";
import { respondToMessageRequest } from "../app/devotional/chats/api/requests";
import { createChatGroup } from "../app/devotional/chats/api/groups";
import { fetchConversationReadThrough } from "../app/devotional/chats/api/readReceipts";
import { applyReadReceipt } from "../app/devotional/chats/utils/messages";
import type { ChatMessage } from "../app/devotional/chats/types/types";

const message = {
    id: "message-id",
    conversationId: "conversation-id",
    senderId: "user-id",
    body: "Hello",
    createdAt: "2026-12-08T09:00:00.000Z",
    editedAt: null,
    isDeleted: false,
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

test("read receipts use the read-through timestamp returned by chat API", async (t) => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () =>
        new Response(
            JSON.stringify({
                success: true,
                data: { readThroughAt: "2026-12-08T09:00:00.000Z" },
            }),
            { headers: { "Content-Type": "application/json" } },
        );
    t.after(() => {
        globalThis.fetch = originalFetch;
    });

    const result = await fetchConversationReadThrough(
        "conversation-id",
        "access-token",
        new AbortController().signal,
    );

    assert.equal(result, "2026-12-08T09:00:00.000Z");
});

test("read receipts mark only own messages through the receipt timestamp", () => {
    const messages: ChatMessage[] = [
        {
            id: "sent",
            roomId: "conversation-id",
            sender: "You",
            content: "Sent",
            isMine: true,
            timestamp: new Date("2026-12-08T08:59:00.000Z"),
        },
        {
            id: "unread",
            roomId: "conversation-id",
            sender: "You",
            content: "Not yet read",
            isMine: true,
            timestamp: new Date("2026-12-08T09:01:00.000Z"),
        },
        {
            id: "incoming",
            roomId: "conversation-id",
            sender: "Other",
            content: "Incoming",
            isMine: false,
            timestamp: new Date("2026-12-08T08:58:00.000Z"),
        },
        {
            id: "sending",
            roomId: "conversation-id",
            sender: "You",
            content: "Still sending",
            isMine: true,
            timestamp: new Date("2026-12-08T08:57:00.000Z"),
            deliveryStatus: "sending",
        },
    ];

    const result = applyReadReceipt(
        messages,
        "2026-12-08T09:00:00.000Z",
    );

    assert.equal(result[0].deliveryStatus, "read");
    assert.equal(result[1].deliveryStatus, "sent");
    assert.equal(result[2].deliveryStatus, undefined);
    assert.equal(result[3].deliveryStatus, "sending");
});
