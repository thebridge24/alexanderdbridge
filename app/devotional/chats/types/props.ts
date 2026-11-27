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
    src?: string; // Avatar image URL.
    name?: string; // Name in case no avatar URL.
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
    error?: string; // New group error message.
    isLoading: boolean; // Whether group creation is loading.
    onRetry: () => void;
    onClose: () => void; // Closes the sheet.
    members: GroupMember[] | undefined; // Available people; undefined until loaded.
    onCreate: (data: NewGroupData) => void | Promise<void>; // Creates the group.
}

// Group Members Props
export interface GroupMembersProps {
    onAdd: () => void; // Opens the member picker.
    selectedIds: string[]; // IDs of selected members.
    members: GroupMember[] | undefined; // Available group members.
    onToggle: (id: string) => void; // Toggles member selection.
}

// New Chat Props
export interface NewChatProps {
    isOpen: boolean;
    onClose: () => void;
    people: ChatPerson[] | undefined;
    currentUser?: Person;
    mockPeople?: ChatPerson[];
    error?: string; // New chat error message.
    isLoading: boolean; // Whether chat creation is loading.
    onRetry: () => void;
    onStart: (data: NewChatData) => void | Promise<void>;
    onSearchPlatform?: (query: string) => void;
}

// Chat Setup Props
export interface ChatSetupProps {
    currentUser: Person;
    icebreaker: string;
    submitError?: string;
    onOpenPicker: () => void;
    person: ChatPerson | null;
    onIcebreakerChange: (value: string) => void;
}

export interface PersonOptionProps<T extends Person> {
    person: T;
    selected: boolean;
    onClick: () => void;
}

// People Picker Props
interface PeoplePickerBaseProps<T extends Person> {
    people: T[] | undefined;
    title: string;
    isOpen: boolean;
    onClose: () => void;
    description: string;
    searchPlaceholder?: string;
    isLoading?: boolean; // Whether people are loading.
    onRetry?: () => void;
    error?: string; // Picker error message.
    onSearch?: (query: string) => void;
}

export type PeoplePickerProps<T extends Person = Person> =
    PeoplePickerBaseProps<T> &
    (
        | {
            mode: "single";
            selectedId?: string | null;
            onSelect: (person: T) => void;
            selectedIds?: never;
            onToggle?: never;
        }
        | {
            mode: "multiple";
            selectedIds: string[];
            onToggle: (id: string) => void;
            selectedId?: never;
            onSelect?: never;
        }
    );

// Group Settings Props
export interface GroupSettingsProps {
    visibility: GroupVisibility; // Current group visibility.
    scheduledDate: string | null; // Selected meeting date.
    onScheduleToggle: () => void; // Toggles meeting scheduling.
    onChange: (visibility: GroupVisibility) => void; // Updates visibility.
}

// Bottom Sheet Props
export interface BottomSheetProps {
    isOpen: boolean; // Controls sheet visibility.
    title?: string; // Header title.
    subtitle?: string; // Header subtitle.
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