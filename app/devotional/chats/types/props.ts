import type { ReactNode } from "react";

// Header Props
export interface HeaderProps {
    back?: boolean; // Indicates if a back button should be displayed
    heading: string; // Heading text for the AppleTypewriterText component
    onSearchClick: () => void; // Callback function for search button click
}

// Avatar Props
export interface AvatarProps {
    src: string; // Source URL for the avatar image
    alt: string; // Alternative text for the avatar image
    size?: number; // Optional size for the avatar (default: 48)
    className?: string; // Optional additional CSS classes
}

// Drawer Props
export interface DrawerProps {
    isOpen: boolean; // Indicates if the drawer is open
    className?: string; // Optional additional CSS classes for the drawer
    ariaLabel?: string; // Optional ARIA label for accessibility (default: "side panel")
    onClose: () => void; // Callback function to close the drawer
    children: ReactNode; // Content to be rendered inside the drawer
    position?: "left" | "right"; // Optional position of the drawer (default: "right")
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
    groupName?: string; // Optional group name for group chat tiles
}