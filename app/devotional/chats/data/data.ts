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
