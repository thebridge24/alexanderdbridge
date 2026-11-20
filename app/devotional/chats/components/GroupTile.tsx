import Avatar from "./Avatar";
import { GroupTileProps } from "../types/ui";

export default function GroupTile(group: GroupTileProps) {
    return (
        <div className="relative dark:bg-zinc-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-3">
            <div>
                <Avatar src={group.avatar} alt={group.name} className="rounded-lg" />
                <h3>{group.name}</h3>
                <span className="shrink-0 min-w-5 h-5 rounded-full grid place-items-center text-sm text-white bg-red-500">
                    {group.unread}
                </span>
            </div>

            <p>
                <span>{group.sender}: </span>
                {group.lastMessage}
            </p>

            <div className="flex gap-1">
                {group.participants.map((participant, index) => (
                    <Avatar key={index} src={participant} alt={`Participant ${index + 1}`} size={30} />
                ))}
            </div>
        </div>
    );
}