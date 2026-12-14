import { ChatType } from "./types";

export interface SuggestedUser {
    id: string;
    name: string;
    isMutual: boolean;
    avatarUrl: string;
    isFollower: boolean;
    isFollowing: boolean;
    verificationTier: string | null;
}

export interface ChatUserPreview {
    id: string;
    displayName: string;
    avatarUrl: string | null;
    verificationTier: string | null;
}

export interface ChatReadReceipt {
    isRead: boolean;
    readByCount: number;
    recipientCount: number;
}

export interface ChatLastMessage extends ChatReadReceipt {
    id: string;
    body: string;
    senderId: string;
    createdAt: string;
}

interface ConversationSummaryBase {
    id: string;
    type: ChatType;
    createdAt: string;
    updatedAt: string;
    unreadCount: number;
    lastMessage: ChatLastMessage | null;
}

export interface DirectConversationSummary extends ConversationSummaryBase {
    type: "direct";
    otherParticipant: ChatUserPreview;
}

interface GroupConversationSummaryBase extends ConversationSummaryBase {
    name: string;
    type: "group";
    avatarUrl: string | null;
    participantCount: number;
    description: string | null;
}

export interface PrivateGroupConversationSummary extends GroupConversationSummaryBase {
    visibility: "private";
    participants: ChatUserPreview[];
}

export interface PublicGroupConversationSummary extends GroupConversationSummaryBase {
    visibility: "public";
}

export type GroupConversationSummary =
    | PrivateGroupConversationSummary
    | PublicGroupConversationSummary;

export type ChatConversationSummary =
    | DirectConversationSummary
    | GroupConversationSummary;

export type StartConversationResult =
    | ChatConversationSummary
    | { requestSent: true };

export interface ChatApiMessage extends ChatReadReceipt {
    id: string;
    conversationId: string;
    senderId: string;
    body: string;
    createdAt: string;
    editedAt: string | null;
    isDeleted: boolean;
    sender: ChatUserPreview;
}

export interface ChatMessagePage {
    items: ChatApiMessage[];
    nextCursor: string | null;
}

export type MessageRequestStatus = "pending" | "accepted" | "rejected";
export type MessageRequestResponse = "accepted" | "rejected";

export interface ChatMessageRequest {
    id: string;
    requesterId: string;
    targetId: string;
    status: MessageRequestStatus;
    createdAt: string;
    updatedAt: string;
    openingLine: string | null;
    requester: ChatUserPreview;
    target: ChatUserPreview;
}
