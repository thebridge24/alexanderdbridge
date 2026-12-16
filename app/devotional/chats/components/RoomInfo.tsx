"use client";

import { useState } from "react";
import {
    LuFlag,
    LuUsers,
    LuLogOut,
    LuTrash2,
} from "react-icons/lu";

import Avatar from "./Avatar";
import Identity from "./Identity";
import BottomSheet from "./BottomSheet";
import type { Person } from "../types/types";
import type { RoomInfoProps } from "../types/props";

type PendingAction = "report" | "leave" | "delete" | null;

export default function RoomInfo({
    room,
    isOpen,
    onClose,
    onNotifySuccess,
    participants = [],
}: RoomInfoProps) {
    const [feedbackMessage, setFeedbackMessage] = useState<string>();
    const [pendingAction, setPendingAction] = useState<PendingAction>(null);

    const isGroup = room.type === "group";
    const name = room.groupName ?? room.sender;

    const handleClose = () => {
        setPendingAction(null);
        setFeedbackMessage(undefined);
        onClose();
    };

    const handleConfirmAction = () => {
        if (!pendingAction) return;

        if (pendingAction === "report") {
            onNotifySuccess?.(
                isGroup ? "Group reported" : "Contact reported",
                isGroup
                    ? "Group report submitted for review."
                    : "Contact report submitted for review.",
                `room-info:${room.id}:report`,
            );
        } else if (pendingAction === "leave") {
            onNotifySuccess?.(
                "Left group",
                "You left this group.",
                `room-info:${room.id}:leave`,
            );
        } else if (pendingAction === "delete") {
            onNotifySuccess?.(
                "Chat deleted",
                "Chat removed from your list.",
                `room-info:${room.id}:delete`,
            );
        }

        setPendingAction(null);
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            className="max-w-2xl"
            onClose={handleClose}
            title={isGroup ? "Group info" : "Contact info"}
            subtitle={
                isGroup
                    ? "Room details, members, and actions"
                    : "Profile details and chat actions"
            }
        >
            <main className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-6 no-scrollbar">
                <section className="flex flex-col items-center rounded-3xl border border-neutral-800 bg-neutral-900/60 px-5 py-6 text-center">
                    <Avatar
                        size={76}
                        alt={name}
                        name={name}
                        src={room.avatar}
                    />

                    <Identity
                        name={name}
                        badgeName={room.sender}
                        className="mt-4 text-base"
                        verificationTier={
                            !isGroup ? room.verificationTier : undefined
                        }
                    />

                    <p className="mt-1 text-xs text-neutral-500">{room.meta}</p>

                    {isGroup && (
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-700 px-3 py-1.5 text-[10px] text-neutral-300">
                            <LuUsers size={12} />
                            Group room
                        </span>
                    )}
                </section>

                {feedbackMessage && (
                    <div
                        role="status"
                        className="rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-xs text-neutral-200"
                    >
                        {feedbackMessage}
                    </div>
                )}

                {pendingAction && (
                    <div className="rounded-2xl border border-rose-900/60 bg-neutral-950 p-4 space-y-3">
                        <p className="text-sm font-semibold text-white">
                            {pendingAction === "report"
                                ? isGroup
                                    ? `Report "${name}"?`
                                    : `Report ${room.sender}?`
                                : pendingAction === "leave"
                                    ? `Leave "${name}"?`
                                    : `Delete chat with ${room.sender}?`}
                        </p>
                        <p className="text-xs text-neutral-400">
                            {pendingAction === "report"
                                ? "Recent messages may be reviewed by moderators."
                                : pendingAction === "leave"
                                    ? "You will no longer receive new messages from this group."
                                    : "This removes the conversation from your view."}
                        </p>
                        <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => setPendingAction(null)}
                                className="cursor-pointer rounded-full border border-neutral-800 px-4 py-2 text-xs font-medium text-neutral-300 transition-colors hover:bg-neutral-900"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmAction}
                                className="cursor-pointer rounded-full bg-[#800020] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-900"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                )}

                {isGroup ? (
                    <>
                        <section>
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-neutral-500">
                                Room details
                            </h3>
                            <div className="divide-y divide-neutral-800 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4">
                                <InfoRow title="Room name" value={name} />
                                <InfoRow
                                    title="Description"
                                    value={room.description ?? "No description added"}
                                />
                            </div>
                        </section>

                        <section>
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
                                    Members
                                </h3>
                                <span className="text-xs text-neutral-500">
                                    {participants.length > 0
                                        ? `${participants.length} ${participants.length === 1 ? "member" : "members"}`
                                        : room.meta}
                                </span>
                            </div>

                            <div className="divide-y divide-neutral-800/80 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4">
                                {participants.length > 0 ? (
                                    participants.map((person) => (
                                        <MemberRow
                                            key={person.id}
                                            person={person}
                                        />
                                    ))
                                ) : (
                                    <p className="flex items-center gap-2 py-4 text-xs text-neutral-500">
                                        <LuUsers size={15} />
                                        Member details are not available for this room.
                                    </p>
                                )}
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-neutral-500">
                                Actions
                            </h3>
                            <div className="divide-y divide-neutral-800 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/50">
                                <button
                                    type="button"
                                    onClick={() => setPendingAction("report")}
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left text-sm text-neutral-200 transition-colors hover:bg-neutral-900"
                                >
                                    <LuFlag size={17} className="text-neutral-400" />
                                    <span>Report group</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPendingAction("leave")}
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left text-sm font-medium text-rose-400 transition-colors hover:bg-neutral-900"
                                >
                                    <LuLogOut size={17} />
                                    <span>Leave group</span>
                                </button>
                            </div>
                        </section>
                    </>
                ) : (
                    <>
                        <section>
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-neutral-500">
                                About
                            </h3>
                            <div className="divide-y divide-neutral-800 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4">
                                <InfoRow title="Name" value={room.sender} />
                                <InfoRow title="Status" value={room.meta} />
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-neutral-500">
                                Actions
                            </h3>
                            <div className="divide-y divide-neutral-800 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/50">
                                <button
                                    type="button"
                                    onClick={() => setPendingAction("report")}
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left text-sm text-neutral-200 transition-colors hover:bg-neutral-900"
                                >
                                    <LuFlag size={17} className="text-neutral-400" />
                                    <span>Report contact</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPendingAction("delete")}
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left text-sm font-medium text-rose-400 transition-colors hover:bg-neutral-900"
                                >
                                    <LuTrash2 size={17} />
                                    <span>Delete chat</span>
                                </button>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </BottomSheet>
    );
}

function MemberRow({ person }: { person: Person }) {
    return (
        <div className="flex items-center gap-3 py-3">
            <Avatar
                size={40}
                src={person.avatar}
                name={person.name}
                alt={`${person.name}'s avatar`}
            />

            <div className="min-w-0 flex-1">
                <Identity
                    badgeSize="xs"
                    name={person.name}
                    textClass="text-sm font-medium"
                    verificationTier={person.verificationTier}
                />
            </div>
        </div>
    );
}

function InfoRow({ title, value }: { title: string; value: string }) {
    return (
        <div className="py-3.5">
            <p className="text-[10px] text-neutral-500">{title}</p>
            <p className="mt-1 wrap-break-word text-sm text-neutral-200">
                {value}
            </p>
        </div>
    );
}
