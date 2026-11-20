import Avatar from "./Avatar";
import { GroupTileProps } from "../types/ui";

export default function GroupTile(group: GroupTileProps) {
    return (
        <div className="rounded-3xl min-w-70 p-5 bg-neutral-950 border border-neutral-900 hover:bg-neutral-900/50 transition-colors">
            <div className="flex">
                <Avatar src={group.avatar} alt={group.name} className="rounded-lg" />
                <h3 className="font-bold self-center text-sm overflow-hidden text-ellipsis whitespace-nowrap min-w-0 ml-2">{group.name}</h3>
                {group.unread > 0 && (
                    <span className="shrink-0 min-w-5 h-5 rounded-full grid place-items-center text-sm bg-[#ff0000] ml-auto">
                        {group.unread}
                    </span>
                )}
            </div>

            <p className=" text-zinc-400 my-2 overflow-hidden text-ellipsis whitespace-nowrap min-w-0">
                <span className="font-medium">{group.sender.split(" ")[0]}:{" "}</span>
                {group.lastMessage}
            </p>

            <div className="flex -space-x-2 overflow-hidden">
                {group.participants.slice(0, 3).map((participant, index) => (
                    <Avatar key={index} src={participant} alt={`Participant ${index + 1}`} size={30} />
                ))}
                {group.participants.length > 3 && (
                    <span className="grid place-items-center text-xs font-bold text-neutral-300 ml-3">
                        +{group.participants.length - 3} others
                    </span>
                )}
            </div>
        </div>
    );
}