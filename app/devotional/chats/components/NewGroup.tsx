"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { LuAlignLeft, LuImage, LuPlus } from "react-icons/lu";

import BottomSheet from "./BottomSheet";
import PeoplePicker from "./PeoplePicker";
import GroupMembers from "./GroupMembers";
import GroupSettings from "./GroupSettings";

import type { NewGroupProps } from "../types/props";
import type { GroupVisibility } from "../types/types";

export default function NewGroup({
    error,
    isOpen,
    members,
    onClose,
    onRetry,
    onCreate,
    isLoading,
}: NewGroupProps) {
    const imageInput = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [avatar, setAvatar] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string>();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showPeoplePicker, setShowPeoplePicker] = useState(false);
    const [scheduledDate, setScheduledDate] = useState<string | null>(null);
    const [visibility, setVisibility] = useState<GroupVisibility>("private");

    const handleReset = () => {
        setName("");
        setAvatar(null);
        setSelectedIds([]);
        setVisibility("private");
        setScheduledDate(null);
        setShowPeoplePicker(false);
        setSubmitError(undefined);
        setIsSubmitting(false);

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

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName || selectedIds.length + 1 < 2 || isSubmitting) return;

        setSubmitError(undefined);
        setIsSubmitting(true);

        try {
            await onCreate({
                name: trimmedName,
                avatar,
                memberIds: selectedIds,
                visibility,
            });
            handleClose();
        } catch (createError) {
            setSubmitError(
                createError instanceof Error
                    ? createError.message
                    : "The group could not be created.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={handleClose}
            ariaLabel="Create a group"
            className="max-w-md bg-black text-white"
        >
            <header className="grid place-items-center p-4 pt-2">
                <h2 className="text-xl font-semibold tracking-tight">
                    Create a group
                </h2>

                <p className="mt-0.5 text-xs text-neutral-400">
                    Chat up all your fiends
                </p>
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
                        onAdd={() => setShowPeoplePicker(true)}
                    />
                    {selectedIds.length === 0 && (
                        <p className="-mt-4 px-1 text-[11px] text-neutral-500">
                            You will be included as admin. Add at least one other member.
                        </p>
                    )}

                    <GroupSettings
                        visibility={visibility}
                        onChange={setVisibility}
                        scheduledDate={scheduledDate}
                        onScheduleToggle={handleScheduleToggle}
                    />
                    {submitError && (
                        <p role="alert" className="text-xs leading-relaxed text-rose-400">
                            {submitError}
                        </p>
                    )}
                </main>

                <footer className="shrink-0 pt-2 pb-5">
                    <button
                        type="submit"
                        disabled={!name.trim() || selectedIds.length + 1 < 2 || isSubmitting}
                        className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-4 text-base font-medium text-white shadow-sm transition-all hover:bg-red-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {isSubmitting ? "Creating group..." : "Create group"}
                    </button>
                </footer>
            </form>

            <PeoplePicker
                mode="multiple"
                people={members}
                error={error}
                onRetry={onRetry}
                title="Add members"
                isLoading={isLoading}
                onToggle={toggleMember}
                selectedIds={selectedIds}
                isOpen={showPeoplePicker}
                searchPlaceholder="Search people"
                onClose={() => setShowPeoplePicker(false)}
                description="Select people to add to your group."
            />
        </BottomSheet>
    );
}
