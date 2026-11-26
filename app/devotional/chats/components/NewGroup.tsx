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
            className="max-w-md bg-white text-neutral-900"
        >
            {/* Header */}
            <header className="flex items-center justify-center px-5 pt-2 pb-4">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
                    Create a group
                </h2>
            </header>

            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <main className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pb-6">
                    {/* Group Image & Name */}
                    <div className="overflow-hidden rounded-3xl bg-neutral-100/90">
                        <label className="flex cursor-pointer items-center gap-3.5 px-4 py-3.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-neutral-700 shadow-xs">
                                <LuImage size={18} />
                            </span>

                            <span className="min-w-0 flex-1 truncate text-base text-neutral-500">
                                {avatar?.name || "Add group image"}
                            </span>

                            <button
                                type="button"
                                aria-label="Choose group image"
                                onClick={() => imageInput.current?.click()}
                                className="shrink-0 p-1 text-neutral-800 transition-transform active:scale-90"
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

                        <div className="mx-4 h-px bg-neutral-200/80" />

                        <label className="flex items-center gap-3.5 px-4 py-3.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center text-neutral-700">
                                <LuAlignLeft size={18} />
                            </span>

                            <input
                                required
                                value={name}
                                maxLength={60}
                                id="room-name-input"
                                placeholder="Group name"
                                onChange={(event) => setName(event.target.value)}
                                className="min-w-0 flex-1 bg-transparent text-base text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
                            />
                        </label>
                    </div>

                    {/* Group Members */}
                    <GroupMembers
                        members={members}
                        onToggle={toggleMember}
                        selectedIds={selectedIds}
                        onAdd={() => setShowMemberPicker(true)}
                    />

                    {/* Group Settings */}
                    <GroupSettings
                        visibility={visibility}
                        onChange={setVisibility}
                        scheduledDate={scheduledDate}
                        onScheduleToggle={handleScheduleToggle}
                    />
                </main>

                {/* Primary CTA */}
                <footer className="shrink-0 px-5 pt-2 pb-5">
                    <button
                        type="submit"
                        disabled={!name.trim()}
                        className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-4 text-base font-medium text-white shadow-sm transition-all hover:bg-red-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Create group
                    </button>
                </footer>
            </form>

            {/* Member Picker */}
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
