"use client";

import Avatar from "./Avatar";
import type { ChatSetupProps } from "../types/props";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";
import { LuPlus, LuSearch, LuSparkles, LuMessageCircle } from "react-icons/lu";

export default function ChatSetup({
    person,
    icebreaker,
    currentUser,
    submitError,
    onOpenPicker,
    onIcebreakerChange,
}: ChatSetupProps) {
    const isRequest = person?.isMutual === false;

    return (
        <div className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-neutral-800/70 bg-neutral-900">
                <button
                    type="button"
                    onClick={onOpenPicker}
                    className="flex w-full cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-neutral-300">
                        <LuSearch size={18} />
                    </span>

                    {person ? (
                        <div className="flex min-w-0 flex-1 items-center gap-1">
                            <span className="truncate text-sm font-medium text-neutral-100">
                                {person.name}
                            </span>
                            {person.verificationTier && (
                                <VerifiedBadge
                                    name={person.name}
                                    tier={person.verificationTier}
                                />
                            )}
                        </div>
                    ) : (
                        <span className="flex-1 text-base text-neutral-500">
                            Search people...
                        </span>
                    )}

                    <span className="shrink-0 p-1 text-neutral-300">
                        <LuPlus size={20} />
                    </span>
                </button>

                <div className="mx-4 h-px bg-neutral-800" />

                <label className="flex items-center gap-3.5 px-4 py-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center text-neutral-400">
                        {isRequest ? (
                            <LuSparkles size={18} />
                        ) : (
                            <LuMessageCircle size={18} />
                        )}
                    </span>

                    <input
                        type="text"
                        maxLength={160}
                        value={icebreaker}
                        onChange={(event) => onIcebreakerChange(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent text-base text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
                        placeholder={
                            person
                                ? isRequest
                                    ? `Write an intro request to ${person.name}...`
                                    : `Say hi to ${person.name} (optional)...`
                                : "Optional opening line..."
                        }
                    />
                </label>
            </div>

            {isRequest && person && (
                <p className="px-2 text-xs leading-relaxed text-neutral-400">
                    You and{" "}
                    <span className="font-medium text-neutral-200">
                        {person.name}
                    </span>{" "}
                    are not mutual followers yet. This will arrive as a{" "}
                    <span className="font-medium text-rose-400">
                        message request
                    </span>
                    .
                </p>
            )}

            {submitError && (
                <p role="alert" className="px-2 text-xs leading-relaxed text-rose-400">
                    {submitError}
                </p>
            )}

            <section
                aria-label="Chat participants"
                className="flex items-start gap-5 overflow-x-auto px-1 pt-1 pb-2 no-scrollbar"
            >
                <div className="flex shrink-0 flex-col items-center text-center opacity-80">
                    <Avatar
                        src={currentUser.avatar}
                        name={currentUser.name || "You"}
                        alt={`${currentUser.name}'s avatar`}
                    />

                    <span className="mt-2 max-w-16 truncate text-xs font-semibold text-neutral-200">
                        You
                    </span>
                    <span className="text-[11px] text-neutral-500">Me</span>
                </div>

                {person && (
                    <div className="flex shrink-0 flex-col items-center text-center">
                        <Avatar
                            name={person.name}
                            src={person.avatar}
                            alt={`${person.name}'s avatar`}
                            className="ring-2 ring-[#800020] ring-offset-2 ring-offset-neutral-950"
                        />

                        <span className="mt-2 max-w-16 truncate text-xs font-semibold text-neutral-100">
                            {person.name}
                        </span>
                    </div>
                )}
            </section>
        </div>
    );
}
