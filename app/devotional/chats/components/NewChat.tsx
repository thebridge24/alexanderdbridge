"use client";

import { useState } from "react";
import type { SubmitEvent } from "react";

import ChatSetup from "./ChatSetup";
import BottomSheet from "./BottomSheet";
import PeoplePicker from "./PeoplePicker";

import { chatUser } from "../data/data";
import type { ChatPerson } from "../types/types";
import type { NewChatProps } from "../types/props";

export default function NewChat({
    people,
    currentUser,
    mockPeople,
    isLoading,
    error,
    isOpen,
    onClose,
    onRetry,
    onStart,
    onSearchPlatform,
}: NewChatProps) {
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState<ChatPerson | null>(null);
    const [icebreaker, setIcebreaker] = useState("");
    const [submitError, setSubmitError] = useState<string>();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isRequest = selectedPerson?.isMutual === false;
    const pickerPeople = mockPeople ?? people;

    const handlePickerSelect = (person: ChatPerson) => {
        setSelectedPerson(person);
        setSubmitError(undefined);
    };

    const handleReset = () => {
        setSelectedPerson(null);
        setIcebreaker("");
        setIsPickerOpen(false);
        setSubmitError(undefined);
        setIsSubmitting(false);
    };

    const handleClose = () => {
        handleReset();
        onClose();
    };

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!selectedPerson || isSubmitting) return;

        setSubmitError(undefined);
        setIsSubmitting(true);

        try {
            await onStart({
                person: selectedPerson,
                openingLine: icebreaker.trim() || undefined,
            });
            handleClose();
        } catch (startError) {
            setSubmitError(
                startError instanceof Error
                    ? startError.message
                    : "The conversation could not be started.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <BottomSheet
                isOpen={isOpen}
                onClose={handleClose}
                ariaLabel="Start a new chat"
                className="max-w-md bg-neutral-950 text-white"
            >
                <header className="grid place-items-center p-4 pt-2">
                    <h2 className="text-xl font-semibold tracking-tight">
                        New chat
                    </h2>

                    <p className="mt-0.5 text-xs text-neutral-400">
                        Message a friend or reach out to anyone
                    </p>
                </header>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-6 no-scrollbar">
                        <ChatSetup
                            person={selectedPerson}
                            currentUser={currentUser ?? chatUser}
                            icebreaker={icebreaker}
                            submitError={submitError}
                            onIcebreakerChange={setIcebreaker}
                            onOpenPicker={() => setIsPickerOpen(true)}
                        />
                    </main>

                    <footer className="shrink-0 px-5 pt-2 pb-5">
                        <button
                            type="submit"
                            disabled={!selectedPerson || isSubmitting}
                            className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-4 text-base font-medium text-white shadow-sm transition-all hover:bg-[#9a0026] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {isSubmitting
                                ? "Starting..."
                                : !selectedPerson
                                    ? "Start chat"
                                    : isRequest
                                        ? `Send request to ${selectedPerson.name}`
                                        : `Chat with ${selectedPerson.name}`}
                        </button>
                    </footer>
                </form>
            </BottomSheet>

            <PeoplePicker<ChatPerson>
                isOpen={isPickerOpen}
                onClose={() => setIsPickerOpen(false)}
                people={pickerPeople}
                isLoading={mockPeople ? false : isLoading}
                error={mockPeople ? undefined : error}
                onRetry={mockPeople ? undefined : onRetry}
                mode="single"
                selectedId={selectedPerson?.id}
                title="Select a person"
                description="Choose someone to start a conversation with."
                searchPlaceholder="Search people..."
                onSearch={onSearchPlatform}
                onSelect={handlePickerSelect}
            />
        </>
    );
}
