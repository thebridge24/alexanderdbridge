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
}

export interface ChatLastMessage {
    id: string;
    body: string;
    senderId: string;
    createdAt: string;
}

interface ConversationSummaryBase {
    id: string;
    createdAt: string;
    updatedAt: string;
    unreadCount: number;
    type: "direct" | "group";
    lastMessage: ChatLastMessage | null;
}

export interface DirectConversationSummary extends ConversationSummaryBase {
    type: "direct";
    otherParticipant: ChatUserPreview;
}

interface GroupConversationSummaryBase extends ConversationSummaryBase {
    type: "group";
    name: string;
    avatarUrl: string | null;
    participantCount: number;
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

export interface ChatApiMessage {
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
