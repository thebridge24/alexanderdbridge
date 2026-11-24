export type ChatSearchType = "direct" | "group";

export interface ChatSearchItem {
    id: string;
    meta?: string;
    sender: string;
    avatar?: string;
    message: string;
    groupName?: string;
    type: ChatSearchType;
    verificationTier?: string | null;
}
