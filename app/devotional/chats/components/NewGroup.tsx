"use client";

import type { SubmitEvent } from "react";
import { useRef, useState, useEffect } from "react";

import GroupSetup from "./GroupSetup";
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
    onNotifyError,
    onNotifySuccess,
}: NewGroupProps) {
    const avatarUrl = useRef<string | undefined>(undefined);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [avatar, setAvatar] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string>();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showMemberPicker, setShowMemberPicker] = useState(false);
    const [visibility, setVisibility] = useState<GroupVisibility>("private");
    const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);

    useEffect(() => () => {
        if (avatarUrl.current) {
            URL.revokeObjectURL(avatarUrl.current);
        }
    }, []);

    const clearAvatar = () => {
        if (avatarUrl.current) {
            URL.revokeObjectURL(avatarUrl.current);
            avatarUrl.current = undefined;
        }
        setAvatarPreview(undefined);
    };

    const handleAvatarChange = (file: File | null) => {
        clearAvatar();
        setAvatar(file);
        if (file) {
            avatarUrl.current = URL.createObjectURL(file);
            setAvatarPreview(avatarUrl.current);
        }
    };

    const handleReset = () => {
        setName("");
        setDescription("");
        handleAvatarChange(null);
        setSelectedIds([]);
        setVisibility("private");
        setShowMemberPicker(false);
        setSubmitError(undefined);
        setIsSubmitting(false);
    };

    const handleClose = () => {
        handleReset();
        onClose();
    };

    const toggleMember = (id: string) => {
        setSelectedIds((current) => current.includes(id)
            ? current.filter((memberId) => memberId !== id)
            : [...current, id]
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
            });
            onNotifySuccess?.(
                "Group created",
                `"${trimmedName}" is ready for your members.`,
                `new-group:${trimmedName}`,
            );
            handleClose();
        } catch (error) {
            const messageText = error instanceof Error ? error.message : "The group could not be created.";

            setSubmitError(messageText);
            onNotifyError?.("Couldn't create group", messageText, "new-group-error");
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
                    <GroupSetup
                        name={name}
                        avatar={avatar}
                        onNameChange={setName}
                        description={description}
                        avatarPreview={avatarPreview}
                        onAvatarChange={handleAvatarChange}
                        onDescriptionChange={setDescription}
                    />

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

                    <GroupSettings visibility={visibility} onChange={setVisibility} />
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
