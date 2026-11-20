
// Avatar Props
export interface AvatarProps {
    src?: string; // Source URL for the avatar image
    alt?: string; // Alternative text for the avatar image
    size?: number; // Optional size for the avatar (default is 40)
    className?: string; // Optional additional CSS classes
}

// Chat Tile Props
export interface ChatTileProps {
    id: string; // Unique identifier for the chat message
    sender: string; // Name of the sender
    unread: number; // Count of unread messages
    message: string; // Content of the chat message
    timestamp: Date; // Timestamp of when the message was sent
    isRead: boolean; // Indicates if the message has been read
    avatar: string; // Source URL for the sender's avatar image
}