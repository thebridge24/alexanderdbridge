"use client";

import { useState } from "react";
import type { SubmitEvent } from "react";

import ChatSetup from "./ChatSetup";
import BottomSheet from "./BottomSheet";

import type { ChatPerson } from "../types/types";
import type { NewChatProps } from "../types/props";

export default function NewChat({
    error,
    isOpen,
    people,
    onClose,
    onRetry,
    onStart,
    isLoading,
    onNotifyError,
    onNotifySuccess,
    onSearchPlatform,
}: NewChatProps) {
    const [selectedPerson, setSelectedPerson] = useState<ChatPerson | null>(null);
    const [message, setMessage] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string>();

    const isRequest = selectedPerson?.isMutual === false;

    const handleSelectPerson = (person: ChatPerson) => {
        setSelectedPerson(person);
        setSearchQuery("");
        setSubmitError(undefined);
    };

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
        setSelectedPerson(null);
        setSubmitError(undefined);
        onSearchPlatform?.(query);
    };

    const handleReset = () => {
        setSelectedPerson(null);
        setMessage("");
        setSearchQuery("");
        setSubmitError(undefined);
        setIsSubmitting(false);
    };

    const handleClose = () => {
        handleReset();
        onClose();
    };

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (
            !selectedPerson ||
            isSubmitting ||
            (isRequest && !message.trim())
        ) return;

        setSubmitError(undefined);
        setIsSubmitting(true);

        try {
            await onStart({
                person: selectedPerson,
                message: message.trim() || undefined,
            });
            onNotifySuccess?.(
                isRequest ? "Message request sent" : "Chat started",
                isRequest
                    ? `Request sent to ${selectedPerson.name}.`
                    : `Conversation with ${selectedPerson.name} is ready.`,
                `new-chat:${selectedPerson.id}`,
            );
            handleClose();
        } catch (startError) {
            const messageText = startError instanceof Error
                ? startError.message : "The conversation could not be started.";
            setSubmitError(messageText);
            onNotifyError?.("Couldn't start chat", messageText, "new-chat-error");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={handleClose}
            title="Start a new chat"
            subtitle="Message a friend or reach out to anyone"
        >
            <form
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col"
            >
                <main className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-6 no-scrollbar">
                    <ChatSetup
                        error={error}
                        people={people}
                        message={message}
                        onRetry={onRetry}
                        isLoading={isLoading}
                        person={selectedPerson}
                        searchQuery={searchQuery}
                        submitError={submitError}
                        onMessageChange={setMessage}
                        onSearchChange={handleSearchChange}
                        onSelectPerson={handleSelectPerson}
                    />
                </main>

                <footer className="shrink-0 px-5 pt-2 pb-5">
                    <button
                        type="submit"
                        disabled={
                            !selectedPerson ||
                            isSubmitting ||
                            (isRequest && !message.trim())
                        }
                        className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-4 text-base font-medium text-white shadow-sm transition-all hover:bg-[#9a0026] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {isSubmitting ? "Starting..."
                            : !selectedPerson ? "Start chat"
                                : isRequest
                                    ? `Send request to ${selectedPerson.name}`
                                    : `Chat with ${selectedPerson.name}`}
                    </button>
                </footer>
            </form>
        </BottomSheet>
    );
}
