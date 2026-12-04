"use client";

import { LuX, LuBell, LuUsers } from "react-icons/lu";

import Avatar from "./Avatar";
import Identity from "./Identity";
import BottomSheet from "./BottomSheet";
import type { RoomInfoProps } from "../types/props";

export default function RoomInfo({
    room,
    isOpen,
    onClose,
    participants = [],
}: RoomInfoProps) {
    const isGroup = room.type === "group";
    const name = room.groupName ?? room.sender;

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            className="max-w-2xl"
        >
            <header className="flex shrink-0 items-center justify-between px-5 pb-4">
                <div>
                    <h2 className="text-lg font-bold text-white">
                        {isGroup ? "Group info" : "Contact info"}
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500">
                        {isGroup ? "Room details and members" : "Profile and conversation details"}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close room information"
                    className="grid size-9 place-items-center rounded-full text-neutral-400 hover:bg-neutral-900 hover:text-white"
                >
                    <LuX size={18} />
                </button>
            </header>

            <main className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pb-8">
                <section className="flex flex-col items-center rounded-3xl border border-neutral-800 bg-neutral-900/60 px-5 py-6 text-center">
                    <Avatar size={76} alt={name} name={name} src={room.avatar} />

                    <Identity
                        name={name}
                        badgeName={room.sender}
                        className="mt-4 text-base"
                        verificationTier={!isGroup ? room.verificationTier : undefined}
                    />
                    <p className="mt-1 text-xs text-neutral-500">{room.meta}</p>
                    {isGroup && (
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-700 px-3 py-1.5 text-[10px] text-neutral-300">
                            <LuUsers size={12} />
                            Group room
                        </span>
                    )}
                </section>

                {isGroup ? (
                    <>
                        <section>
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-neutral-500">
                                Room details
                            </h3>
                            <div className="divide-y divide-neutral-800 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4">
                                <InfoRow title="Room name" value={name} />
                                <InfoRow title="Description" value="No description added" />
                            </div>
                        </section>
                        <section>
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
                                    Members
                                </h3>
                                <span className="text-xs text-neutral-500">
                                    {room.meta}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4">
                                {participants.length > 0 ? participants.map((avatar, index) => (
                                    <Avatar
                                        key={`${avatar}-${index}`}
                                        src={avatar}
                                        alt="Group member"
                                        size={42}
                                    />
                                )) : (
                                    <p className="flex items-center gap-2 py-2 text-xs text-neutral-500">
                                        <LuUsers size={15} />
                                        Member details will appear here.
                                    </p>
                                )}
                            </div>
                        </section>
                        <section className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4">
                            <LuBell className="mb-3 text-neutral-300" size={18} />
                            <p className="text-sm font-semibold text-white">Notifications</p>
                            <p className="mt-1 text-xs text-neutral-500">
                                Manage alerts for this group in your notification settings.
                            </p>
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
                                Recent message
                            </h3>
                            <p className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4 text-sm leading-relaxed text-neutral-300">
                                {room.message || "No messages yet."}
                            </p>
                        </section>
                    </>
                )}
            </main>
        </BottomSheet>
    );
}

function InfoRow({ title, value }: { title: string; value: string }) {
    return (
        <div className="py-3.5">
            <p className="text-[10px] text-neutral-500">{title}</p>
            <p className="mt-1 wrap-break-word text-sm text-neutral-200">{value}</p>
        </div>
    );
}
