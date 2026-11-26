"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { LuAlignLeft, LuImage, LuPlus } from "react-icons/lu";

import BottomSheet from "./BottomSheet";
import GroupMembers from "./GroupMembers";
import MemberPicker from "./MemberPicker";
import GroupSettings from "./GroupSettings";

import type { NewGroupProps } from "../types/props";
import type { GroupVisibility } from "../types/types";

export default function NewGroup({
    isOpen,
    members,
    onClose,
    onCreate,
}: NewGroupProps) {
    const imageInput = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [avatar, setAvatar] = useState<File | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showMemberPicker, setShowMemberPicker] = useState(false);
    const [visibility, setVisibility] = useState<GroupVisibility>("private");
    const [scheduledDate, setScheduledDate] = useState<string | null>(null);

    const handleReset = () => {
        setName("");
        setAvatar(null);
        setSelectedIds([]);
        setVisibility("private");
        setScheduledDate(null);
        setShowMemberPicker(false);

        if (imageInput.current) {
            imageInput.current.value = "";
        }
    };

    const handleClose = () => {
        handleReset();
        onClose();
    };

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;

        if (file) {
            setAvatar(file);
        }
    };

    const toggleMember = (id: string) => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((memberId) => memberId !== id)
                : [...current, id]
        );
    };

    const handleScheduleToggle = () => {
        setScheduledDate((current) =>
            current ? null : "Tomorrow, 10:00 AM"
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) return;

        onCreate({
            name: trimmedName,
            avatar,
            memberIds: selectedIds,
            visibility,
        });

        handleClose();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={handleClose}
            ariaLabel="Create a group"
            className="max-w-md bg-black text-white"
        >
            <header className="flex items-center justify-center p-4 pt-2">
                <h2 className="text-xl font-semibold tracking-tight">
                    Create a group
                </h2>
            </header>

            <form onSubmit={handleSubmit} className="flex min-h-0 px-4 flex-1 flex-col">
                <main className="min-h-0 flex-1 space-y-6 overflow-y-auto pb-6 no-scrollbar">
                    <div className="overflow-hidden rounded-3xl border border-neutral-800/70 bg-neutral-900">
                        <label className="flex cursor-pointer items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-neutral-800/40">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-neutral-300">
                                <LuImage size={18} />
                            </span>

                            <span
                                className={`min-w-0 flex-1 truncate text-base ${avatar ? "text-neutral-100" : "text-neutral-500"
                                    }`}
                            >
                                {avatar?.name || "Add group image"}
                            </span>

                            <button
                                type="button"
                                aria-label="Choose group image"
                                onClick={() => imageInput.current?.click()}
                                className="shrink-0 cursor-pointer p-1 text-neutral-300 transition-transform hover:text-white active:scale-90"
                            >
                                <LuPlus size={20} />
                            </button>

                            <input
                                type="file"
                                accept="image/*"
                                ref={imageInput}
                                className="hidden"
                                onChange={handleImageChange}
                            />
                        </label>

                        <div className="mx-4 h-px bg-neutral-800" />

                        <label className="flex items-center gap-3.5 px-4 py-3.5">
                            <span className="flex size-10 shrink-0 items-center justify-center text-neutral-300">
                                <LuAlignLeft size={18} />
                            </span>

                            <input
                                required
                                value={name}
                                maxLength={60}
                                id="room-name-input"
                                placeholder="Group name"
                                onChange={(event) => setName(event.target.value)}
                                className="min-w-0 flex-1 bg-transparent text-base text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
                            />
                        </label>
                    </div>

                    <GroupMembers
                        members={members}
                        onToggle={toggleMember}
                        selectedIds={selectedIds}
                        onAdd={() => setShowMemberPicker(true)}
                    />

                    <GroupSettings
                        visibility={visibility}
                        onChange={setVisibility}
                        scheduledDate={scheduledDate}
                        onScheduleToggle={handleScheduleToggle}
                    />
                </main>

                <footer className="shrink-0 pt-2 pb-5">
                    <button
                        type="submit"
                        disabled={!name.trim()}
                        className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-4 text-base font-medium text-white shadow-sm transition-all hover:bg-red-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Create group
                    </button>
                </footer>
            </form>

            <MemberPicker
                members={members}
                onToggle={toggleMember}
                selectedIds={selectedIds}
                isOpen={showMemberPicker}
                onClose={() => setShowMemberPicker(false)}
            />
        </BottomSheet>
    );
}
