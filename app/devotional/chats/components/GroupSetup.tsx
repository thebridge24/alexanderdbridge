"use client";

import { useRef, useEffect } from "react";
import { LuType, LuImage, LuAlignLeft } from "react-icons/lu";

interface GroupSetupProps {
    name: string;
    avatar: File | null;
    description: string;
    avatarPreview?: string;
    onNameChange: (value: string) => void;
    onAvatarChange: (file: File | null) => void;
    onDescriptionChange: (value: string) => void;
}

export default function GroupSetup({
    name,
    avatar,
    description,
    onNameChange,
    avatarPreview,
    onAvatarChange,
    onDescriptionChange,
}: GroupSetupProps) {
    const imageInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!avatar && imageInput.current) {
            imageInput.current.value = "";
        }
    }, [avatar]);

    const handleAvatarChange = (file: File | null) => {
        onAvatarChange(file);

        if (!file && imageInput.current) imageInput.current.value = "";
    };

    return (
        <>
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
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => handleAvatarChange(event.target.files?.[0] ?? null)}
                />
            </label>

            {avatar && (
                <div className="flex items-center justify-center text-[11px] whitespace-nowrap min-w-0 w-full px-2">
                    <span className="truncate min-w-0 font-medium text-neutral-300">{avatar.name}</span>
                    <span className="text-neutral-400 shrink-0 ml-1 mr-2">selected.</span>
                    <button
                        type="button"
                        onClick={() => handleAvatarChange(null)}
                        className="shrink-0 cursor-pointer text-neutral-200 underline underline-offset-2 hover:text-white transition-colors"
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
                        onChange={(event) => onNameChange(event.target.value)}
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
                        onChange={(event) => onDescriptionChange(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent text-base text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
                    />
                </label>
            </div>
        </>
    );
}
