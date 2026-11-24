import type { ChatSearchItem } from "../types/types";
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
    sender: "Richard Raphael",
    groupName: "Tech Community",
    verificationTier: "verified",
    avatar: "/stack_menu_logo.png",
    message: "I've shared the new project update.",
  },

  // GROUP CHAT: Without optional metadata
  {
    id: "group-4",
    type: "group",
    sender: "Jane Doe",
    groupName: "Prayer Circle",
    message: "Good morning, everyone!",
  },
];
