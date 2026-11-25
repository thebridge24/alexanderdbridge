export type ChatSearchType = "direct" | "group";
export type ChatFabAction = "new-chat" | "new-group";
export type ChatRoomAction = "report" | "block" | "delete" | "leave";
export type ChatDataStatus = "loading" | "refreshing" | "error" | "empty" | "ready";

export interface ChatMessage {
    id: string;
    roomId: string;
    sender: string;
    content: string;
    timestamp: Date;
    isMine: boolean;
    avatar?: string;
    verificationTier?: string | null;
}

export interface ChatSearchItem {
    id: string;
    meta: string;
    sender: string;
    avatar?: string;
    message: string;
    groupName?: string;
    type: ChatSearchType;
    verificationTier?: string | null;
}
