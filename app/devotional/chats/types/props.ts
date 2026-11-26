import type { ReactNode } from "react";
import type {
    ChatType,
    ChatMessage,
    GroupMember,
    ChatDataStatus,
    ChatRoomAction,
    ChatSearchItem,
    GroupVisibility,
    CreateGroupData,
} from "./types";

// Message Bubble Props
export interface MessageBubbleProps {
    isGroup: boolean; // Whether the conversation is a group.
    message: ChatMessage; // Message displayed in the bubble.
}

// Chat Action Props
export interface ChatActionProps {
    isGroup: boolean; // Whether the chat is a group.
    onAction: (action: ChatRoomAction) => void; // Handles the selected action.
}

// Chat Fab Props
export interface ChatFabProps {
    type: ChatType; // Determines the creation action.
    className?: string; // Additional positioning styles.
    onAction: (action: ChatType) => void; // Handles the selected chat type.
}

// Group Row Props
export interface GroupRowProps<TGroup extends { id: string; roomId: string }> {
    groups: TGroup[]; // Groups displayed in the carousel.
    isLoading: boolean; // Whether groups are loading.
    onSelect: (roomId: string) => void; // Opens the selected group.
}

// Avatar Props
export interface AvatarProps {
    src: string; // Avatar image URL.
    alt: string; // Accessible image description.
    size?: number; // Avatar size (default: 48).
    className?: string; // Additional styling.
}

// Header Props
export interface HeaderProps {
    back?: boolean; // Whether to show the back button.
    heading: string; // Header title.
    onSearchClick: () => void; // Opens chat search.
    onRefreshClick: () => void; // Refreshes chat data.
    isRefreshing: boolean; // Whether data is refreshing.
}

// State View Props
export interface StateViewProps {
    title?: string; // State heading.
    compact?: boolean; // Whether to use compact layout.
    description?: string; // Additional state information.
    onRetry?: () => void; // Handles retry actions.
    status: ChatDataStatus; // Current data state.
}

// Bottom Sheet Props
export interface BottomSheetProps {
    isOpen: boolean; // Controls sheet visibility.
    className?: string; // Additional container styles.
    ariaLabel?: string; // Accessible sheet description.
    onClose: () => void; // Closes the sheet.
    children: ReactNode; // Sheet content.
}

// Drawer Props
export interface DrawerProps {
    isOpen: boolean; // Controls drawer visibility.
    className?: string; // Additional drawer styles.
    ariaLabel?: string; // Accessible drawer description.
    onClose: () => void; // Closes the drawer.
    children: ReactNode; // Drawer content.
    position?: "left" | "right"; // Drawer placement (default: right).
}

// Chat Layout Props
export interface ChatLayoutProps {
    onClose: () => void; // Closes the conversation.
    isSending?: boolean; // Whether a message is being sent.
    room: ChatSearchItem; // Current conversation details.
    children: ReactNode; // Main conversation content.
    onSendMessage: (message: string) => void; // Sends a message.
    onRoomAction: (action: ChatRoomAction, room: ChatSearchItem) => void; // Handles room actions.
    participants?: string[]; // Group member avatar URLs.
}

// Chat List Props
export interface ChatListProps<TItem extends { id: string; roomId: string }> {
    items: TItem[]; // Conversations to display.
    isLoading: boolean; // Whether conversations are loading.
    className?: string; // Additional list styles.
    emptyTitle?: string; // Empty state heading.
    loadingTitle?: string; // Loading state heading.
    isRefreshing?: boolean; // Whether the list is refreshing.
    emptyDescription?: string; // Empty state description.
    onSelect: (roomId: string) => void; // Opens the selected conversation.
}

// Chat Search Props
export interface ChatSearchProps {
    isOpen: boolean; // Controls search drawer visibility.
    items: ChatSearchItem[]; // Search results.
    onClose: () => void; // Closes the search drawer.
    error?: string; // Search error message.
    isLoading?: boolean; // Whether results are loading.
    isRefreshing?: boolean; // Whether results are refreshing.
    onRetry?: () => void; // Retries the search.
    onSelect: (item: ChatSearchItem) => void; // Opens the selected result.
}

// Chat Room Props
export interface ChatRoomProps {
    room: ChatSearchItem; // Current conversation.
    messages: ChatMessage[]; // Conversation messages.
    onClose: () => void; // Closes the chat room.
    isSending?: boolean; // Whether a message is being sent.
    onSendMessage: (message: string) => void; // Sends a message.
    onRoomAction: (action: ChatRoomAction, room: ChatSearchItem) => void; // Handles room actions.
    messageStatus?: ChatDataStatus; // Message loading state.
    messageError?: string; // Message loading error.
    onRetryMessages?: () => void; // Retries message loading.
    participants?: string[]; // Group member avatar URLs.
}

// New Chat Props
export interface NewChatProps {
    isOpen: boolean; // Controls drawer visibility.
    onClose: () => void; // Closes the drawer.
    items: ChatSearchItem[]; // Available conversations.
    onSelect: (item: ChatSearchItem) => void; // Opens the selected conversation.
}

// Room Info Props
export interface RoomInfoProps {
    isOpen: boolean; // Controls room info visibility.
    onClose: () => void; // Closes room info.
    room: ChatSearchItem; // Current room details.
    participants?: string[]; // Participant avatar URLs.
}

// New Group Props
export interface NewGroupProps {
    isOpen: boolean; // Controls the creation sheet.
    onClose: () => void; // Closes the sheet.
    members: GroupMember[]; // Available friends to add.
    onCreate: (data: CreateGroupData) => void; // Creates the group.
}

// Group Members Props
export interface GroupMembersProps {
    selectedIds: string[]; // IDs of selected members.
    members: GroupMember[]; // Available group members.
    onToggle: (id: string) => void; // Toggles member selection.
    onAdd: () => void; // Opens the member picker.
}

// Member Picker Props
export interface MemberPickerProps {
    isOpen: boolean; // Controls picker visibility.
    members: GroupMember[]; // Searchable members.
    selectedIds: string[]; // IDs of selected members.
    onClose: () => void; // Closes the picker.
    onToggle: (id: string) => void; // Toggles member selection.
}

// Group Settings Props
export interface GroupSettingsProps {
    visibility: GroupVisibility; // Current group visibility.
    scheduledDate: string | null; // Selected meeting date.
    onChange: (visibility: GroupVisibility) => void; // Updates visibility.
    onScheduleToggle: () => void; // Toggles meeting scheduling.
}

// Group Tile Props
export interface GroupTileProps {
    id: string; // Group identifier.
    roomId: string; // Associated chat room ID.
    name: string; // Group name.
    sender: string; // Last message sender.
    unread: number; // Unread message count.
    avatar: string; // Group avatar URL.
    participants: string[]; // Participant avatar URLs.
    lastMessage: string; // Latest message content.
    onSelect?: () => void; // Opens the group.
}

// Chat Tile Props
export interface ChatTileProps {
    id: string; // Conversation identifier.
    roomId: string; // Associated chat room ID.
    sender: string; // Message sender.
    unread: number; // Unread message count.
    message: string; // Latest message content.
    timestamp: Date; // Message timestamp.
    isRead: boolean; // Whether the message was read.
    avatar: string; // Sender avatar URL.
    groupName?: string; // Group name, if applicable.
    onSelect?: () => void; // Opens the conversation.
}