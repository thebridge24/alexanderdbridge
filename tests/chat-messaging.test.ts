import { test } from "node:test";
import assert from "node:assert/strict";

import { sendConversationMessage } from "../app/devotional/chats/api/messages";
import { respondToMessageRequest } from "../app/devotional/chats/api/requests";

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
