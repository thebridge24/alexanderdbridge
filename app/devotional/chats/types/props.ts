import type { ReactNode } from "react";
import type { ChatType, ChatMessage, ChatDataStatus, ChatRoomAction, ChatSearchItem } from "./types";

// Message Bubble Props
export interface MessageBubbleProps {
    isGroup: boolean; // Indicates if the chat is a group chat
    message: ChatMessage; // chat message for the message bubble
}

// Chat Action Props
export interface ChatActionProps {
    isGroup: boolean; // Indicates if the chat is a group chat
    onAction: (action: ChatRoomAction) => void; // Callback function to handle chat actions
}

// Chat Fab Props
export interface ChatFabProps {
    type: ChatType; // Determines the button icon and action.
    className?: string; // Additional classes for positioning the floating button.
    onAction: (action: ChatType) => void; // Called when the user selects a chat creation action.
}

// Group Row Props
export interface GroupRowProps<TGroup extends { id: string; roomId: string }> {
    groups: TGroup[]; // Groups to display in the horizontal carousel.
    isLoading: boolean; // Indicates whether groups are loading.
    onSelect: (roomId: string) => void; // Called when a group is selected.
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

// State View Props
export interface StateViewProps {
    title?: string; // Heading displayed in the state view.
    compact?: boolean; // Renders a smaller, compact version of the view.
    description?: string; // Additional information explaining the current state.
    onRetry?: () => void; // Callback triggered when the user clicks retry.
    status: ChatDataStatus; // Determines which state to display (loading, error, empty, etc.).
}

// Bottom Sheet Props
export interface BottomSheetProps {
    isOpen: boolean; // Controls whether the bottom sheet is visible.
    className?: string; // Additional Tailwind classes for the sheet container.
    ariaLabel?: string; // Accessible description of the sheet.
    onClose: () => void; // Callback triggered when the sheet should close.
    children: ReactNode; // Content rendered inside the bottom sheet.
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

// Chat Layout Props
export interface ChatLayoutProps {
    onClose: () => void; // Called when the user clicks the back or close button.
    isSending?: boolean; // Indicates that a message is currently being submitted.
    room: ChatSearchItem; // Conversation information used to populate the header.
    children: ReactNode; // Main conversation content rendered between the header and footer.
    onSendMessage: (message: string) => void; // Called when the user submits a message from the composer.
    onRoomAction: (action: ChatRoomAction, room: ChatSearchItem) => void; // Handles actions selected from the room options menu.
}

// Chat List Props
export interface ChatListProps<TItem extends { id: string; roomId: string }> {
    items: TItem[]; // Conversations to display.
    isLoading: boolean; // Indicates whether conversations are loading.
    className?: string; // Additional classes for the list container.
    emptyTitle?: string; // Heading displayed when the list is empty.
    loadingTitle?: string; // Heading displayed during initial loading.
    isRefreshing?: boolean; // Indicates whether the list is being refreshed.
    emptyDescription?: string; // Description displayed when the list is empty.
    onSelect: (roomId: string) => void; // Called when a conversation is selected.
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

// Chat Room Props
export interface ChatRoomProps {
    room: ChatSearchItem; // The currently selected direct or group conversation.
    messages: ChatMessage[]; // Messages belonging to the currently selected conversation
    onClose: () => void; // Callback function to close the chat room
    isSending?: boolean; // Optional flag to indicate if a message is being sent.
    onSendMessage: (message: string) => void; // Callback function to send a new message.
    onRoomAction: (action: ChatRoomAction, room: ChatSearchItem) => void; // Handles actions such as reporting, blocking, deleting or leaving a conversation
    messageStatus?: ChatDataStatus; // Optional status of the conversation's messages
    messageError?: string; // Optional error message returned when fetching messages fails.
    onRetryMessages?: () => void; // Optional callback function to retry fetching messages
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