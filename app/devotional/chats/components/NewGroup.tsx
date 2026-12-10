"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { LuType, LuImage, LuAlignLeft } from "react-icons/lu";

import BottomSheet from "./BottomSheet";
import MemberPicker from "./MemberPicker";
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
    currentUser,
}: NewGroupProps) {
    const imageInput = useRef<HTMLInputElement>(null);
    const avatarPreviewUrlRef = useRef<string | undefined>(undefined);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [avatar, setAvatar] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string>();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showMemberPicker, setShowMemberPicker] = useState(false);
    const [scheduledDate, setScheduledDate] = useState<string | null>(null);
    const [visibility, setVisibility] = useState<GroupVisibility>("private");
    const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);

    useEffect(
        () => () => {
            if (avatarPreviewUrlRef.current) {
                URL.revokeObjectURL(avatarPreviewUrlRef.current);
            }
        },
        [],
    );

    const clearAvatarPreview = () => {
        if (avatarPreviewUrlRef.current) {
            URL.revokeObjectURL(avatarPreviewUrlRef.current);
            avatarPreviewUrlRef.current = undefined;
        }
        setAvatarPreview(undefined);
    };

    const handleReset = () => {
        setName("");
        setDescription("");
        setAvatar(null);
        clearAvatarPreview();
        setSelectedIds([]);
        setVisibility("private");
        setScheduledDate(null);
        setShowMemberPicker(false);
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
            clearAvatarPreview();
            const previewUrl = URL.createObjectURL(file);
            avatarPreviewUrlRef.current = previewUrl;
            setAvatarPreview(previewUrl);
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
                description: description.trim(),
                avatar,
                memberIds: selectedIds,
                visibility,
                scheduledDate,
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
            title="Create a group"
            subtitle="Chat up all your friends"
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 px-4 flex-1 flex-col">
                <main className="min-h-0 flex-1 space-y-6 overflow-y-auto pb-6 no-scrollbar">
                    <label className="mx-auto flex w-fit cursor-pointer">
                        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-neutral-800 text-neutral-300">
                            {avatarPreview ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={avatarPreview}
                                    alt="Selected group avatar"
                                    className="size-full object-cover"
                                />
                            ) : (
                                <LuImage size={18} />
                            )}
                        </span>

                        <input
                            type="file"
                            ref={imageInput}
                            className="hidden"
                            onChange={handleImageChange}
                            accept="image/jpeg,image/png,image/webp"
                        />
                    </label>
                    {avatar && (
                        <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-400">
                            <span>{avatar.name} selected.</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setAvatar(null);
                                    clearAvatarPreview();
                                    if (imageInput.current) imageInput.current.value = "";
                                }}
                                className="text-neutral-200 underline underline-offset-2"
                            >
                                Remove image
                            </button>
                        </div>
                    )}

                    <div className="overflow-hidden rounded-3xl border border-neutral-800/70 bg-neutral-900">
                        <label className="flex items-center gap-3.5 px-4 py-3.5">
                            <span className="flex size-10 shrink-0 items-center justify-center text-neutral-300">
                                <LuType size={18} />
                            </span>

                            <input
                                required
                                value={name}
                                maxLength={40}
                                id="group-name-input"
                                placeholder="Group name"
                                onChange={(event) => setName(event.target.value)}
                                className="min-w-0 flex-1 bg-transparent text-base text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
                            />
                        </label>

                        <div className="mx-4 h-px bg-neutral-800" />

                        <label className="flex items-center gap-3.5 px-4 py-3.5">
                            <span className="flex size-10 shrink-0 items-center justify-center text-neutral-300">
                                <LuAlignLeft size={18} />
                            </span>

                            <input
                                maxLength={80}
                                value={description}
                                id="group-description-input"
                                placeholder="Group description"
                                onChange={(event) => setDescription(event.target.value)}
                                className="min-w-0 flex-1 bg-transparent text-base text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
                            />
                        </label>
                    </div>

                    <GroupMembers
                        members={members}
                        onToggle={toggleMember}
                        currentUser={currentUser}
                        selectedIds={selectedIds}
                        onAdd={() => setShowMemberPicker(true)}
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

            <MemberPicker
                error={error}
                people={members}
                onRetry={onRetry}
                isLoading={isLoading}
                onToggle={toggleMember}
                selectedIds={selectedIds}
                isOpen={showMemberPicker}
                onClose={() => setShowMemberPicker(false)}
            />
        </BottomSheet>
    );
}
