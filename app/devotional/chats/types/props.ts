import type { ReactNode } from "react";
import type {
    Person,
    ChatType,
    ChatPerson,
    ChatMessage,
    GroupMember,
    NewChatData,
    NewGroupData,
    ChatDataStatus,
    ChatRoomAction,
    ChatSearchItem,
    GroupVisibility,
} from "./types";

// Chat Action Props
export interface ChatActionProps {
    isGroup: boolean; // Whether the chat is a group.
    onAction: (action: ChatRoomAction) => void; // Handles the selected action.
}

// Message Bubble Props
export interface MessageBubbleProps {
    isGroup: boolean; // Whether the conversation is a group.
    message: ChatMessage; // Message displayed in the bubble.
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

// Person Option Props
export interface PersonOptionProps {
    person: Person; // Person displayed in the picker.
    selected: boolean; // Whether the person is selected.
    onClick: () => void; // Handles person selection.
}

// Group Members Props
export interface GroupMembersProps {
    onAdd: () => void; // Opens the member picker.
    selectedIds: string[]; // IDs of selected members.
    members: GroupMember[] | undefined; // Available members.
    onToggle: (id: string) => void; // Toggles member selection.
}

// Group Settings Props
export interface GroupSettingsProps {
    visibility: GroupVisibility; // Current group visibility.
    scheduledDate: string | null; // Selected meeting date.
    onScheduleToggle: () => void; // Toggles meeting scheduling.
    onChange: (visibility: GroupVisibility) => void; // Updates visibility.
}

// Room Info Props
export interface RoomInfoProps {
    isOpen: boolean; // Controls room info visibility.
    onClose: () => void; // Closes room info.
    room: ChatSearchItem; // Current room details.
    participants?: string[]; // Participant avatar URLs.
}

// Avatar Props
export interface AvatarProps {
    src?: string; // Avatar image URL.
    name?: string; // Name used when no avatar is available.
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

// Person Picker Props
export interface PersonPickerProps {
    error?: string; // Error loading people.
    people: ChatPerson[]; // Available people.
    onRetry?: () => void; // Retries loading people.
    isLoading: boolean; // Whether people are loading.
    onSelect: (person: ChatPerson) => void; // Selects a person.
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
    title?: string; // Optional header title.
    subtitle?: string; // Optional header subtitle.
    className?: string; // Additional container styles.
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
    participants?: string[]; // Group member avatar URLs.
    onSendMessage: (message: string) => void; // Sends a message.
    onRoomAction: (action: ChatRoomAction, room: ChatSearchItem) => void; // Handles room actions.
}

// Identity Props
export interface IdentityProps {
    name: string; // Person's display name.
    badgeName?: string; // Name associated with the verification badge.
    className?: string; // Additional container styles.
    textClass?: string; // Additional name text styles.
    badgeClass?: string; // Additional badge styles.
    verificationTier?: string | null; // Person's verification level.
    badgeSize?: "xs" | "sm" | "md" | "lg"; // Verification badge size.
}

// New Group Props
export interface NewGroupProps {
    isOpen: boolean; // Controls the creation sheet.
    error?: string; // Group creation error message.
    isLoading: boolean; // Whether group creation is loading.
    onRetry: () => void; // Retries loading available members.
    onClose: () => void; // Closes the sheet.
    members: GroupMember[] | undefined; // Available people; undefined until loaded.
    onCreate: (data: NewGroupData) => void | Promise<void>; // Creates the group.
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
    error?: string; // Search error message.
    items: ChatSearchItem[]; // Search results.
    onClose: () => void; // Closes the search drawer.
    isLoading?: boolean; // Whether results are loading.
    onRetry?: () => void; // Retries the search.
    isRefreshing?: boolean; // Whether results are refreshing.
    onSelect: (item: ChatSearchItem) => void; // Opens the selected result.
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

// Member Picker Props
export interface MemberPickerProps {
    isOpen: boolean; // Controls picker visibility.
    onClose: () => void; // Closes the picker.
    selectedIds: string[]; // IDs of selected people.
    onToggle: (id: string) => void; // Toggles person selection.
    people: GroupMember[] | undefined; // Available people.
    isLoading?: boolean; // Whether people are loading.
    error?: string; // People loading error.
    onRetry?: () => void; // Retries loading people.
    onSearch?: (query: string) => void; // Handles people search.
}

// New Chat Props
export interface NewChatProps {
    isOpen: boolean; // Controls the creation sheet.
    onClose: () => void; // Closes the sheet.
    people: ChatPerson[] | undefined; // Available people.
    mockPeople?: ChatPerson[]; // Optional mock people for testing.
    error?: string; // Error loading available people.
    isLoading: boolean; // Whether available people are loading.
    onRetry: () => void; // Retries loading available people.
    onStart: (data: NewChatData) => void | Promise<void>; // Starts the conversation.
    onSearchPlatform?: (query: string) => void; // Searches the wider platform.
}

// Chat Room Props
export interface ChatRoomProps {
    room: ChatSearchItem; // Current conversation.
    onClose: () => void; // Closes the chat room.
    isSending?: boolean; // Whether a message is being sent.
    messageError?: string; // Message loading error.
    messages: ChatMessage[]; // Conversation messages.
    participants?: string[]; // Group member avatar URLs.
    onRetryMessages?: () => void; // Retries message loading.
    messageStatus?: ChatDataStatus; // Message loading state.
    onSendMessage: (message: string) => void; // Sends a message.
    onRoomAction: (action: ChatRoomAction, room: ChatSearchItem) => void; // Handles room actions.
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

// Chat Setup Props
export interface ChatSetupProps {
    message: string; // Opening message.
    people: ChatPerson[] | undefined; // Available people.
    searchQuery: string; // Current people search query.
    isLoading: boolean; // Whether people are loading.
    error?: string; // People loading error.
    submitError?: string; // Submission error.
    onRetry?: () => void; // Retries loading people.
    person: ChatPerson | null; // Currently selected person.
    onSearchChange: (value: string) => void; // Updates the search query.
    onSelectPerson: (person: ChatPerson) => void; // Selects a person.
    onMessageChange: (value: string) => void; // Updates the opening message.
}