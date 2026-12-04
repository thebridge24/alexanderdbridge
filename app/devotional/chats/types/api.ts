export interface SuggestedUser {
    id: string;
    name: string;
    isMutual: boolean;
    avatarUrl: string;
    isFollower: boolean;
    isFollowing: boolean;
    verificationTier: string | null;
}
