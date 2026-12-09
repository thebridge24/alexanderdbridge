import Avatar from "./Avatar";
import { motion } from "framer-motion";
import { BsPeople } from "react-icons/bs";
import type { GroupTileProps } from "../types/props";
import { tileItemVariants } from "../types/animations";

export default function GroupTile(group: GroupTileProps) {
    return (
        <motion.div variants={tileItemVariants} className="snap-start flex-none">
            <button
                type="button"
                onClick={group.onSelect}
                aria-label={`Open ${group.name} group conversation`}
                className="box-border w-[75vw] min-w-70 max-w-100 md:w-[32vw] md:max-w-87.5 xl:w-[24vw] xl:max-w-[320px] cursor-pointer rounded-3xl p-5 border border-neutral-900 text-left hover:bg-neutral-900/50 transition-colors"
            >
                <div className="flex min-w-0">
                    {group && !group.avatar ? (
                        <div className="grid size-12 shrink-0 place-items-center rounded-full border border-neutral-800 bg-neutral-900">
                            <BsPeople className="text-neutral-400" />
                        </div>
                    ) : (
                        <Avatar alt={group.name} name={group.name} src={group.avatar} />
                    )}

                    <h3 className="font-bold flex-1 self-center text-sm overflow-hidden text-ellipsis whitespace-nowrap min-w-0 ml-2">
                        {group.name}
                    </h3>

                    {group.unread > 0 && (
                        <span className="shrink-0 size-5 rounded-full grid place-items-center text-xs bg-[#800020] ml-auto">
                            {group.unread}
                        </span>
                    )}
                </div>

                <p className="text-[11px] leading-snug truncate w-full min-w-0 max-w-full text-neutral-500 my-3 overflow-hidden text-ellipsis whitespace-nowrap">
                    {group.sender && (
                        <span className="font-bold">{group.sender.split(" ")[0]}: </span>
                    )}
                    {group.lastMessage || "No messages yet"}
                </p>

                <div className="flex -space-x-2 overflow-hidden">
                    {group.participants.slice(0, 3).map((participant, index) => (
                        <Avatar
                            size={28}
                            key={index}
                            src={participant}
                            alt={`Participant ${index + 1}`}
                            className="border-2 border-black"
                        />
                    ))}

                    {group.participants.length > 3 && (
                        <span className="grid place-items-center text-xs font-bold text-neutral-300 ml-3">
                            +{group.participants.length - 3} others
                        </span>
                    )}
                </div>
            </button>
        </motion.div>
    );
}
