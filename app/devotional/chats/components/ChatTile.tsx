import Link from "next/link";
import Avatar from "./Avatar";
import { ChatTileProps } from "../types/ui";

export default function ChatTile(chat: ChatTileProps) {
    return (
        <li className="relative">
            <Link
                href={`/chats/${chat.id}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-800 transition-colors duration-300 rounded-lg"
            >
                <Avatar src={chat.avatar} alt={`${chat.sender}'s avatar`} />

                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    {/* First row: Name and timestamp */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                        <h3 className="text-sm overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{chat.sender}</h3>
                        <time dateTime={chat.timestamp.toISOString()} className="shrink-0 text-xs whitespace-nowrap">11:50 AM</time>
                    </div>

                    {/* Second row: Message and status */}
                    <div className="flex items-center justify-between gap-2 min-w-0">

                        <p className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-xs">
                            {chat.message}
                        </p>

                        {chat.unread > 0 ? (
                            <span className="shrink-0 min-w-5 h-5 rounded-full grid place-items-center text-sm text-white bg-red-500">
                                {chat.unread}
                            </span>
                        ) : chat.isRead ? (
                            <span className="shrink-0 text-grey">✓</span>
                        ) :
                            <span className="shrink-0 text-green">✓✓</span>
                        }
                    </div>
                </div>
            </Link>

            {/* Avatar button sits above the link avatar */}
            <button
                type="button"
                className="avatar-preview"
                aria-label={`View ${chat.sender}'s profile picture`}
            />
        </li>
    );
}
