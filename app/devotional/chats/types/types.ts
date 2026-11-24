export type ChatSearchType = "direct" | "group";

export interface ChatSearchItem {
    id: string;
    title: string;
    meta?: string;
    subtitle?: string;
    avatarUrl?: string;
    type: ChatSearchType;
    verificationTier?: string | null;
}