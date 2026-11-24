export type ChatSearchType = "direct" | "group";

export interface ChatMessage {
    id: string;
    roomId: string;
    sender: string;
    content: string;
    timestamp: Date;
    isMine: boolean;
    avatar?: string;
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
