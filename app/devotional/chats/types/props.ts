import type { ReactNode } from "react";
import type { ChatConversationSummary, MessageRequestResponse } from "./api";
import type {
    Person,
    ChatType,
    ToastItem,
    ChatPerson,
    ChatMessage,
    NewChatData,
    GroupMember,
    NewGroupData,
    ChatDataStatus,
    ChatSearchItem,
    GroupVisibility,
    ToastSuccessFn,
    ToastErrorFn,
} from "./types";

// Chat Props
export interface MessageBubbleProps {
    isGroup: boolean;
    isGrouped: boolean;
    message: ChatMessage;
}

export interface ChatFabProps {
    type: ChatType;
    className?: string;
    onAction: (action: ChatType) => void;
}

export interface ChatLayoutProps {
    onClose: () => void;
    room: ChatSearchItem;
    children: ReactNode;
    currentUser?: Person;
    isResponding?: boolean;
    participants?: Person[];
    onNotifyError?: ToastErrorFn;
    onNotifySuccess?: ToastSuccessFn;
    respondingTo?: MessageRequestResponse | null;
    onSendMessage: (message: string) => Promise<boolean>;
    onRespondToRequest: (status: MessageRequestResponse) => Promise<boolean>;
}

export interface ChatListProps<TItem extends { id: string; roomId: string }> {
    items: TItem[];
    isLoading: boolean;
    className?: string;
    emptyTitle?: string;
    emptyDescription?: string;
    onSelect: (roomId: string) => void;
}

export interface ChatSearchProps {
    isOpen: boolean;
    error?: string;
    placeholder?: string;
    items: ChatSearchItem[];
    onClose: () => void;
    isLoading?: boolean;
    onRetry?: () => void;
    onSelect: (item: ChatSearchItem) => void;
}

export interface ChatRoomProps {
    room: ChatSearchItem;
    onClose: () => void;
    participants?: Person[];
    onMessageSent?: () => void;
    onNotifyError?: ToastErrorFn;
    onNotifySuccess?: ToastSuccessFn;
    onConversationRead?: (conversationId: string) => void;
    onMessageRequestResolved?: (
        conversation: ChatConversationSummary | null,
    ) => void;
}

export interface RoomInfoProps {
    isOpen: boolean;
    onClose: () => void;
    room: ChatSearchItem;
    participants?: Person[];
    onNotifyError?: ToastErrorFn;
    onNotifySuccess?: ToastSuccessFn;
}

export interface ChatTileProps {
    id: string;
    roomId: string;
    sender: string;
    unread: number;
    avatar: string;
    message: string;
    timestamp: Date;
    isRead: boolean;
    groupName?: string;
    onSelect?: () => void;
    isLastMessageMine: boolean;
    verificationTier?: string | null;
}

// Group Props
export interface GroupRowProps<TGroup extends { id: string; roomId: string }> {
    groups: TGroup[];
    isLoading: boolean;
    onSelect: (roomId: string) => void;
}

export interface GroupSettingsProps {
    visibility: GroupVisibility;
    onChange: (visibility: GroupVisibility) => void;
}

export interface GroupMembersProps {
    onAdd: () => void;
    selectedIds: string[];
    members: GroupMember[] | undefined;
    onToggle: (id: string) => void;
    currentUser: Person | undefined;
}

export interface NewGroupProps {
    isOpen: boolean;
    error?: string;
    isLoading: boolean;
    onRetry: () => void;
    onClose: () => void;
    onNotifyError?: ToastErrorFn;
    onNotifySuccess?: ToastSuccessFn;
    currentUser: Person | undefined;
    members: GroupMember[] | undefined;
    onCreate: (data: NewGroupData) => void | Promise<void>;
}

export interface GroupTileProps {
    id: string;
    roomId: string;
    name: string;
    sender: string;
    unread: number;
    avatar: string;
    participants: string[];
    lastMessage: string;
    onSelect?: () => void;
}

export interface MemberPickerProps {
    isOpen: boolean;
    onClose: () => void;
    selectedIds: string[];
    onToggle: (id: string) => void;
    people: GroupMember[] | undefined;
    isLoading?: boolean;
    error?: string;
    onRetry?: () => void;
    onSearch?: (query: string) => void;
}

// Layout Props
export interface BottomSheetProps {
    isOpen: boolean;
    title?: string;
    subtitle?: string;
    className?: string;
    onClose: () => void;
    children: ReactNode;
}

export interface AvatarProps {
    src?: string;
    name?: string;
    alt: string;
    size?: number;
    className?: string;
}

export interface DrawerProps {
    isOpen: boolean;
    className?: string;
    ariaLabel?: string;
    onClose: () => void;
    children: ReactNode;
    position?: "left" | "right";
}

export interface HeaderProps {
    back?: boolean;
    heading: string;
    onSearchClick: () => void;
    onRefreshClick: () => void;
    isRefreshing: boolean;
}

export interface IdentityProps {
    name: string;
    badgeName?: string;
    className?: string;
    textClass?: string;
    badgeClass?: string;
    verificationTier?: string | null;
    badgeSize?: "xs" | "sm" | "md" | "lg";
}

export interface StateViewProps {
    title?: string;
    icon?: ReactNode;
    compact?: boolean;
    description?: string;
    onRetry?: () => void;
    status: ChatDataStatus;
}

export interface ToasterProps {
    toasts: ToastItem[];
    onDismiss: (id: string) => void;
}

// People Props
export interface PersonOptionProps {
    person: Person;
    selected: boolean;
    onClick: () => void;
}

export interface PersonPickerProps {
    error?: string;
    people: ChatPerson[];
    onRetry?: () => void;
    isLoading: boolean;
    onSelect: (person: ChatPerson) => void;
}

export interface NewChatProps {
    isOpen: boolean;
    onClose: () => void;
    error?: string;
    isLoading: boolean;
    onRetry: () => void;
    onNotifyError?: ToastErrorFn;
    onNotifySuccess?: ToastSuccessFn;
    people: ChatPerson[] | undefined;
    onSearchPlatform?: (query: string) => void;
    onStart: (data: NewChatData) => void | Promise<void>;
}

export interface ChatSetupProps {
    message: string;
    people: ChatPerson[] | undefined;
    searchQuery: string;
    isLoading: boolean;
    error?: string;
    submitError?: string;
    onRetry?: () => void;
    person: ChatPerson | null;
    onSearchChange: (value: string) => void;
    onSelectPerson: (person: ChatPerson) => void;
    onMessageChange: (value: string) => void;
}
