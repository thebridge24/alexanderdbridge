import type { ChatMessage, ChatSearchItem } from "../types/types";
import type { ChatTileProps, GroupTileProps } from "../types/props";

export const chatTiles: ChatTileProps[] = [
  {
    id: "1",
    sender: "Jane Doe",
    unread: 0,
    message: "Hello, how are you doing?",
    timestamp: new Date("2026-11-21T11:50:00"),
    isRead: false,
    avatar: "/stack_menu_logo.png",
  },
  {
    id: "2",
    sender: "John Doe",
    unread: 0,
    message: "Hello, how are you doing today that is that message?",
    timestamp: new Date("2026-11-21T11:45:00"),
    isRead: true,
    avatar: "/stact-gate_black_on_white.png",
  },
  {
    id: "3",
    sender: "Jude Luke",
    unread: 0,
    message: "Hello, how are you doing?",
    timestamp: new Date("2026-11-21T11:40:00"),
    isRead: true,
    avatar: "/stack_menu_logo.png",
  },
  {
    id: "4",
    sender: "Morris Doe",
    unread: 3,
    message: "Hello, how are you doing?",
    timestamp: new Date("2026-11-21T11:35:00"),
    isRead: false,
    avatar: "/stact-gate_black_on_white.png",
  },
];

export const groupTiles: GroupTileProps[] = [
  {
    id: "1",
    unread: 0,
    sender: "Alice Smith",
    name: "Jesus Community",
    avatar: "/stack_menu_logo.png",
    lastMessage: "Hello, everyone!",
    participants: [
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
    ],
  },
  {
    id: "2",
    unread: 3,
    sender: "John Smith",
    name: "Winners circle",
    avatar: "/business.png",
    lastMessage:
      "The time is not here and I am not waiting for the time to show up now",
    participants: [
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
    ],
  },
  {
    id: "3",
    unread: 5,
    sender: "Alice Smith",
    name: "Jesus Community",
    avatar: "/stack_menu_logo.png",
    lastMessage: "Hello, everyone!",
    participants: [
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
      "/stack_menu_logo.png",
      "/stact-gate_black_on_white.png",
    ],
  },
];

export const chatMessages: ChatMessage[] = [
  // Direct conversation
  {
    id: "msg-1",
    sender: "Jane Doe",
    content: "Hey! How are you doing today?",
    timestamp: new Date("2026-11-24T08:30:00"),
    isMine: false,
    avatar: "/stack_menu_logo.png",
  },
  {
    id: "msg-2",
    sender: "Me",
    content: "I'm doing great. How about you?",
    timestamp: new Date("2026-11-24T08:32:00"),
    isMine: true,
  },
  {
    id: "msg-3",
    sender: "Jane Doe",
    content: "I'm good too. I wanted to ask about the project we discussed yesterday.",
    timestamp: new Date("2026-11-24T08:34:00"),
    isMine: false,
    avatar: "/stack_menu_logo.png",
  },
  {
    id: "msg-4",
    sender: "Me",
    content: "Sure, what would you like to know?",
    timestamp: new Date("2026-11-24T08:35:00"),
    isMine: true,
  },
  {
    id: "msg-5",
    sender: "Jane Doe",
    content: "Have you had a chance to review the latest designs?",
    timestamp: new Date("2026-11-24T08:36:00"),
    isMine: false,
    avatar: "/stack_menu_logo.png",
  },
  {
    id: "msg-6",
    sender: "Me",
    content: "Yes, I reviewed them. Everything looks good so far. I'll send my feedback shortly.",
    timestamp: new Date("2026-11-24T08:40:00"),
    isMine: true,
  },

  // Group conversation
  {
    id: "msg-7",
    sender: "Alice Smith",
    content: "Good morning everyone! 👋",
    timestamp: new Date("2026-11-24T09:00:00"),
    isMine: false,
    avatar: "/stack_menu_logo.png",
  },
  {
    id: "msg-8",
    sender: "David James",
    content: "Morning Alice. Hope everyone is having a productive day.",
    timestamp: new Date("2026-11-24T09:02:00"),
    isMine: false,
    avatar: "/business.png",
  },
  {
    id: "msg-9",
    sender: "Me",
    content: "Good morning, everyone!",
    timestamp: new Date("2026-11-24T09:05:00"),
    isMine: true,
  },
  {
    id: "msg-10",
    sender: "Alice Smith",
    content: "Just shared the meeting notes. Please check the document when you can.",
    timestamp: new Date("2026-11-24T09:08:00"),
    isMine: false,
    avatar: "/stack_menu_logo.png",
  },
  {
    id: "msg-11",
    sender: "Michael Brown",
    content: "I've checked it. The second section needs a few adjustments.",
    timestamp: new Date("2026-11-24T09:12:00"),
    isMine: false,
    avatar: "/business.png",
  },
  {
    id: "msg-12",
    sender: "Me",
    content: "I'll take a look at that and update it.",
    timestamp: new Date("2026-11-24T09:15:00"),
    isMine: true,
  },
];

export const chatSearchItems: ChatSearchItem[] = [
  // DIRECT CHAT: With avatar
  {
    id: "direct-1",
    type: "direct",
    sender: "Jane Doe",
    meta: "Last seen recently",
    verificationTier: "verified",
    avatar: "/stack_menu_logo.png",
    message: "Hello, how are you doing?",
  },
  // DIRECT CHAT: Without avatar
  {
    id: "direct-2",
    type: "direct",
    sender: "John Doe",
    meta: "Last seen 2 hours ago",
    message: "Are we still meeting tomorrow?",
  },
  // DIRECT CHAT: With avatar, without verification
  {
    id: "direct-3",
    type: "direct",
    sender: "Morris Doe",
    avatar: "/business.png",
    meta: "Last seen 1 hour ago",
    message: "I've sent you the documents.",
  },
  // GROUP CHAT: With avatar
  {
    id: "group-1",
    type: "group",
    meta: "24 members",
    sender: "Alice Smith",
    groupName: "Jesus Community",
    avatar: "/stack_menu_logo.png",
    message: "Welcome everyone to today's discussion!",
  },
  // GROUP CHAT: Without avatar
  {
    id: "group-2",
    type: "group",
    meta: "18 members",
    sender: "David James",
    groupName: "Developers Hub",
    message: "Has anyone tried the latest Next.js update?",
  },
  // GROUP CHAT: With avatar and verification
  {
    id: "group-3",
    type: "group",
    meta: "56 members",
    sender: "Duke Luke",
    groupName: "Tech Community",
    verificationTier: "verified",
    avatar: "/stack_menu_logo.png",
    message: "I've shared the new project update.",
  },
];
