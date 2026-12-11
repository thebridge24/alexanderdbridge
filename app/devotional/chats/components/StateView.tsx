import type { StateViewProps } from "../types/props";
import { LuBan, LuRefreshCw, LuCircleAlert } from "react-icons/lu";

export default function StateView({
    icon,
    title,
    status,
    onRetry,
    description,
    compact = false,
}: StateViewProps) {
    if (status === "ready") return null;

    if (status === "refreshing") {
        return (
            <div
                role="status"
                className={`h-full flex items-center justify-center gap-2 text-[11px] text-neutral-500 ${compact ? "py-2" : "py-4"}`}
            >
                <LuRefreshCw size={13} className="animate-spin" />
                <span>{title ?? "Refreshing chats..."}</span>
            </div>
        );
    }

    if (status === "loading") {
        return (
            <div
                role="status"
                className={`h-full flex items-center justify-center gap-2 text-[11px] text-neutral-500 ${compact ? "py-3" : "py-12"}`}
            >
                <LuRefreshCw size={15} className="animate-spin" />
                <span>{title ?? "Loading conversations..."}</span>
            </div>
        );
    }

    const isError = status === "error";
    const Icon = isError ? LuCircleAlert : LuBan;

    return (
        <div
            role={isError ? "alert" : "status"}
            className={`h-full flex flex-col items-center justify-center px-6 text-center ${compact ? "py-8" : "py-16"}`}
        >
            <div className="mb-3 grid size-12 place-items-center rounded-full bg-neutral-900">
                {icon ?? (
                    <Icon
                        size={20}
                        className={isError ? "text-red-400" : "text-neutral-500"}
                    />
                )}
            </div>
            <h3 className="text-xs font-bold text-neutral-300">
                {title ?? (isError ? "Couldn't load conversations" : "No conversations yet")}
            </h3>
            <p className="mt-1 max-w-xs text-[10px] leading-relaxed text-neutral-500">
                {description ?? (isError
                    ? "Check your connection and try again."
                    : "Your conversations will appear here when you start chatting."
                )}
            </p>
            {isError && onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="cursor-pointer mt-4 rounded-full border border-neutral-700 px-4 py-2 text-[11px] font-semibold text-neutral-200 transition-colors hover:bg-neutral-900"
                >
                    Try again
                </button>
            )}
        </div>
    );
}
