import type { ReactNode } from "react";
import type { ChatMessage, ChatDataStatus, ChatRoomAction, ChatSearchItem } from "./types";

// Chat Action Props
export interface ChatActionProps {
    isGroup: boolean; // Indicates if the chat is a group chat
    onAction: (action: ChatRoomAction) => void; // Callback function to handle chat actions
}

// Avatar Props
export interface AvatarProps {
    src: string; // Source URL for the avatar image
    alt: string; // Alternative text for the avatar image
    size?: number; // Optional size for the avatar (default: 48)
    className?: string; // Optional additional CSS classes
}

// Header Props
export interface HeaderProps {
    back?: boolean; // Indicates if a back button should be displayed
    heading: string; // Heading text for the AppleTypewriterText component
    onSearchClick: () => void; // Callback function for search button click
    onRefreshClick: () => void; // Callback function for refresh button click
    isRefreshing: boolean; // Flag to indicate if the refresh action is in progress (default: false)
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

// Chat Room Props
export interface ChatRoomProps {
    room: ChatSearchItem; // The chat room information, including id, sender, avatar, message, etc.
    messages: ChatMessage[]; // Array of chat messages in the room
    onClose: () => void; // Callback function to close the chat room
    isSending?: boolean; // Optional flag to indicate if a message is being sent (default: false)
    onSendMessage: (message: string) => void; // Callback function to send a new message in the chat room
    onRoomAction: (action: ChatRoomAction, room: ChatSearchItem) => void;
    messageStatus?: ChatDataStatus; // Optional status of the chat messages (e.g., "loading", "ready", "empty", "error")
    messageError?: string; // Optional error message
    onRetryMessages?: () => void; // Optional callback function to retry fetching messages
}

// Chat Search Props
export interface ChatSearchProps {
    isOpen: boolean; // Indicates if the chat search drawer is open
    items: ChatSearchItem[]; // Array of chat search items to be displayed
    onClose: () => void; // Callback function to close the chat search drawer
    error?: string; // Optional error message to be displayed in the chat search drawer
    isLoading?: boolean; // Optional flag to indicate if the chat search is loading (default: false)
    isRefreshing?: boolean;  // Optional flag to indicate if the refresh action is in progress (default: false)
    onRetry?: () => void; // Optional callback function to retry searching
    onSelect: (item: ChatSearchItem) => void; // Callback function when a chat search item is selected
}

export interface StateViewProps {
    title?: string;
    compact?: boolean;
    description?: string;
    onRetry?: () => void;
    status: ChatDataStatus;
}

export interface MessageBubbleProps {
    isGroup: boolean; // Indicates if the chat is a group chat
    message: ChatMessage; // chat message for the message bubble
}

// Group Tile Props
export interface GroupTileProps {
    id: string; // Unique identifier for the group tile
    roomId: string; // Chat room ID used to select this group's conversation
    name: string; // Name of the group
    sender: string; // Name of the sender of the last message
    unread: number; // Count of unread messages in the group
    avatar: string; // Source URL for the group's avatar image
    participants: string[]; // List of participant avatar URLs
    lastMessage: string; // Content of the last message in the group
    onSelect?: () => void; // Opens this group's conversation
}

// Chat Tile Props
export interface ChatTileProps {
    id: string; // Unique identifier for the chat tile
    roomId: string; // Chat room ID used to select this conversation
    sender: string; // Name of the sender
    unread: number; // Count of unread messages
    message: string; // Content of the chat message
    timestamp: Date; // Timestamp of when the message was sent
    isRead: boolean; // Indicates if the message has been read
    avatar: string; // Source URL for the sender's avatar image
    groupName?: string; // Optional group name for group chat tiles
    onSelect?: () => void; // Opens this conversation
}