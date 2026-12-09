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

function getGroupSender(summary: GroupConversationSummary) {
    if (!summary.lastMessage || summary.visibility !== "private") return "";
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
        };
    }

    return {
        id: summary.id,
        type: "group",
        sender: getGroupSender(summary),
        groupName: summary.name,
        avatar: summary.avatarUrl ?? undefined,
        meta: `${summary.participantCount} ${summary.participantCount === 1 ? "member" : "members"}`,
        message: summary.lastMessage?.body ?? "",
        participants:
            summary.visibility === "private"
                ? summary.participants
                    .map((participant) => participant.avatarUrl ?? "")
                    .filter(Boolean)
                : [],
    };
}

export function toChatTile(
    summary: DirectConversationSummary,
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
    };
}

export function toGroupTile(
    summary: GroupConversationSummary,
): GroupTileProps {
    return {
        id: summary.id,
        roomId: summary.id,
        name: summary.name,
        avatar: summary.avatarUrl ?? "",
        sender: getGroupSender(summary),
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
): ChatTileProps {
    const tile = toGroupTile(summary);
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
    };
}
