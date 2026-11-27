export type GroupMember = Person;
export type ChatType = "direct" | "group";
export type GroupVisibility = "private" | "public";
export type ChatRoomAction = "report" | "block" | "delete" | "leave";
export type ChatDataStatus = "loading" | "refreshing" | "error" | "empty" | "ready";

export interface ChatPerson extends Person {
    isMutual: boolean;
}

export interface NewChatData {
    person: ChatPerson;
    openingLine?: string;
}

export interface NewGroupData {
    name: string;
    avatar: File | null;
    memberIds: string[];
    visibility: GroupVisibility;
}

export interface Person {
    id: string;
    name: string;
    avatar?: string;
    verificationTier?: string | null;
}

export interface ChatMessage {
    id: string;
    roomId: string;
    sender: string;
    content: string;
    avatar?: string;
    isMine: boolean;
    timestamp: Date;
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