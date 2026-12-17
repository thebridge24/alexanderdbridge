"use client";

import Avatar from "./Avatar";
import Identity from "./Identity";
import type { ChatSearchItem } from "../types/types";
import { IoPeople, IoChevronBack, IoEllipsisVertical } from "react-icons/io5";

interface ChatHeaderProps {
    room: ChatSearchItem;
    onClose: () => void;
    onOpenInfo: () => void;
}

export default function ChatHeader({ room, onClose, onOpenInfo }: ChatHeaderProps) {
    const isGroup = room.type === "group";
    const name = room.groupName ?? room.sender;

    return (
        <header className="relative z-21 shrink-0 flex items-center gap-2 p-3 bg-black">
            <button
                type="button"
                onClick={onClose}
                aria-label="Close conversation"
                className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
                <IoChevronBack size={24} />
            </button>

            <button
                type="button"
                onClick={onOpenInfo}
                aria-label={`View ${name} information`}
                className="flex flex-1 cursor-pointer min-w-0 items-center gap-2 text-left"
            >
                {isGroup && !room.avatar ? (
                    <div className="grid size-8.5 shrink-0 place-items-center rounded-full border border-neutral-800 bg-neutral-900">
                        <IoPeople className="text-neutral-400" size={15} />
                    </div>
                ) : (
                    <Avatar size={34} alt={name} name={name} src={room.avatar} />
                )}

                <div className="min-w-0">
                    <Identity
                        badgeSize="xs"
                        name={name}
                        badgeClass="p-0"
                        textClass="text-[13px]"
                        badgeName={room.sender}
                        verificationTier={!isGroup ? room.verificationTier : undefined}
                    />

                    <p className="text-[10px] text-neutral-500">
                        {room.meta}
                    </p>
                </div>
            </button>

            <button
                type="button"
                onClick={onOpenInfo}
                aria-label={`View ${name} information`}
                className="grid size-9 cursor-pointer place-items-center rounded-full text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
            >
                <IoEllipsisVertical size={19} />
            </button>
        </header>
    );
}
