export type ChatType = "direct" | "group";
export type GroupVisibility = "private" | "public";
export type ChatRoomAction = "report" | "block" | "delete" | "leave";
export type GroupMember = Pick<ChatSearchItem, "id" | "sender" | "avatar">;
export type ChatDataStatus = "loading" | "refreshing" | "error" | "empty" | "ready";

export interface CreateGroupData {
    name: string;
    avatar: File | null;
    memberIds: string[];
    visibility: GroupVisibility;
}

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
    type: ChatType;
    sender: string;
    avatar?: string;
    message: string;
    groupName?: string;
    verificationTier?: string | null;
}
