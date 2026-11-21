import type { Variants } from "framer-motion";

export const tileListVariants: Variants = {
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.05,
        },
    },
};

export const tileItemVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 12,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.3,
            ease: "easeOut",
        },
    },
};

// Header Props
export interface HeaderProps {
    back?: boolean; // Indicates if a back button should be displayed
    heading: string; // Heading text for the AppleTypewriterText component
}

// Avatar Props
export interface AvatarProps {
    src: string; // Source URL for the avatar image
    alt: string; // Alternative text for the avatar image
    size?: number; // Optional size for the avatar (default is 40)
    className?: string; // Optional additional CSS classes
}

// Group Tile Props
export interface GroupTileProps {
    id: string; // Unique identifier for the group tile
    name: string; // Name of the group
    sender: string; // Name of the sender of the last message
    unread: number; // Count of unread messages in the group
    avatar: string; // Source URL for the group's avatar image
    participants: string[]; // List of participant avatar URLs
    lastMessage: string; // Content of the last message in the group
}

// Chat Tile Props
export interface ChatTileProps {
    id: string; // Unique identifier for the chat tile
    sender: string; // Name of the sender
    unread: number; // Count of unread messages
    message: string; // Content of the chat message
    timestamp: Date; // Timestamp of when the message was sent
    isRead: boolean; // Indicates if the message has been read
    avatar: string; // Source URL for the sender's avatar image
    groupName?: string; // Group name for group chat tiles
}