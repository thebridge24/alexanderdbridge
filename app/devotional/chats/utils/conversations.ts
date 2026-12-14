import type { ChatSearchItem } from "../types/types";
import type {
    ChatTileProps,
    GroupTileProps,
} from "../types/props";
import type {
    ChatConversationSummary,
    GroupConversationSummary,
    DirectConversationSummary,
} from "../types/api";

function getTimestamp(summary: ChatConversationSummary) {
    return new Date(
        summary.lastMessage?.createdAt ?? summary.updatedAt,
    );
}

function getGroupSender(
    summary: GroupConversationSummary,
    currentUserId: string,
) {
    if (!summary.lastMessage || summary.visibility !== "private") return "";
    if (summary.lastMessage.senderId === currentUserId) return "You";
    return (
        summary.participants.find(
            (participant) => participant.id === summary.lastMessage?.senderId,
        )?.displayName ?? ""
    );
}

export function toSearchItem(
    summary: ChatConversationSummary,
): ChatSearchItem {
    if (summary.type === "direct") {
        return {
            id: summary.id,
            type: "direct",
            sender: summary.otherParticipant.displayName,
            avatar: summary.otherParticipant.avatarUrl ?? undefined,
            meta: "Direct conversation",
            message: summary.lastMessage?.body ?? "",
            unreadCount: summary.unreadCount,
            lastMessageSenderId: summary.lastMessage?.senderId,
            verificationTier: summary.otherParticipant.verificationTier,
        };
    }

    return {
        id: summary.id,
        type: "group",
        sender: getGroupSender(summary, ""),
        groupName: summary.name,
        description: summary.description ?? undefined,
        avatar: summary.avatarUrl ?? undefined,
        meta: `${summary.participantCount} ${summary.participantCount === 1 ? "member" : "members"}`,
        message: summary.lastMessage?.body ?? "",
        unreadCount: summary.unreadCount,
        lastMessageSenderId: summary.lastMessage?.senderId,
        participants: summary.visibility === "private"
            ? summary.participants.map((participant) => ({
                id: participant.id,
                name: participant.displayName,
                avatar: participant.avatarUrl ?? undefined,
                verificationTier: participant.verificationTier,
            }))
            : [],
    };
}

export function toChatTile(
    summary: DirectConversationSummary,
    currentUserId: string,
): ChatTileProps {
    return {
        id: summary.id,
        roomId: summary.id,
        sender: summary.otherParticipant.displayName,
        avatar: summary.otherParticipant.avatarUrl ?? "",
        unread: summary.unreadCount,
        message: summary.lastMessage?.body ?? "",
        timestamp: getTimestamp(summary),
        isRead: summary.lastMessage?.isRead ?? false,
        verificationTier: summary.otherParticipant.verificationTier,
        isLastMessageMine:
            summary.lastMessage?.senderId === currentUserId,
    };
}

export function toGroupTile(
    summary: GroupConversationSummary,
    currentUserId: string,
): GroupTileProps {
    return {
        id: summary.id,
        roomId: summary.id,
        name: summary.name,
        avatar: summary.avatarUrl ?? "",
        sender: getGroupSender(summary, currentUserId),
        unread: summary.unreadCount,
        lastMessage: summary.lastMessage?.body ?? "",
        participants:
            summary.visibility === "private"
                ? summary.participants
                    .map((participant) => participant.avatarUrl ?? "")
                    .filter(Boolean)
                : [],
    };
}

export function toGroupChatTile(
    summary: GroupConversationSummary,
    currentUserId: string,
): ChatTileProps {
    const tile = toGroupTile(summary, currentUserId);
    return {
        id: tile.id,
        roomId: tile.roomId,
        sender: tile.sender,
        unread: tile.unread,
        avatar: tile.avatar,
        groupName: tile.name,
        message: tile.lastMessage,
        timestamp: getTimestamp(summary),
        isRead: summary.lastMessage?.isRead ?? false,
        isLastMessageMine:
            summary.lastMessage?.senderId === currentUserId,
    };
}
