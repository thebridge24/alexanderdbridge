import type { ChatMessageRequest } from "./api";

export type GroupMember = Person;
export type ChatType = "direct" | "group";
export type GroupVisibility = "private" | "public";
export type ToastVariant = "info" | "success" | "error" | "loading";
export type ChatDataStatus = "loading" | "refreshing" | "error" | "empty" | "ready";

export interface ChatPerson extends Person {
    isMutual: boolean;
}

export interface NewChatData {
    message?: string;
    person: ChatPerson;
}

export interface Person {
    id: string;
    name: string;
    avatar?: string;
    verificationTier?: string | null;
}

export interface ToastOptions {
    id?: string;
    duration?: number;
    onRetry?: () => void;
}

export type ToastErrorFn = (
    title: string,
    description?: string,
    options?: ToastOptions,
) => string;

export type ToastSuccessFn = (
    title: string,
    description?: string,
    id?: string,
) => string;

export interface ToastItem {
    id: string;
    title: string;
    duration?: number;
    description?: string;
    variant?: ToastVariant;
    onRetry?: () => void;
}

export interface NewGroupData {
    name: string;
    description: string;
    avatar: File | null;
    memberIds: string[];
    visibility: GroupVisibility;
    scheduledDate: string | null;
}

export interface ChatMessage {
    id: string;
    clientId?: string;
    roomId: string;
    sender: string;
    content: string;
    avatar?: string;
    isMine: boolean;
    timestamp: Date;
    verificationTier?: string | null;
    deliveryStatus?: "sending" | "sent" | "read";
}

export interface ChatSearchItem {
    id: string;
    meta: string;
    type: ChatType;
    sender: string;
    avatar?: string;
    message: string;
    groupName?: string;
    description?: string;
    participants?: Person[];
    verificationTier?: string | null;
    unreadCount?: number;
    lastMessageSenderId?: string;
    messageRequest?: Pick<
        ChatMessageRequest,
        "id" | "createdAt" | "openingLine" | "requesterId" | "targetId"
    > & {
        direction: "sent" | "received";
    };
}