"use client";

import { useCallback, useState } from "react";
import type { ToastItem } from "../types/types";

type NewToast = Omit<ToastItem, "id"> & { id?: string };

export default function useToaster() {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const dismiss = useCallback((id: string) => {
        setToasts((current) => current.filter((item) => item.id !== id));
    }, []);

    const notify = useCallback((toast: NewToast) => {
        const id = toast.id ?? crypto.randomUUID();
        setToasts((current) => [
            ...current.filter((item) => item.id !== id).slice(-2),
            { ...toast, id },
        ]);
        return id;
    }, []);

    const error = useCallback(
        (
            title: string,
            description?: string,
            options?: { id?: string; onRetry?: () => void },
        ) =>
            notify({
                id: options?.id,
                variant: "error",
                title,
                description,
                onRetry: options?.onRetry,
            }),
        [notify],
    );

    const success = useCallback(
        (title: string, description?: string, id?: string) =>
            notify({ id, variant: "success", title, description }),
        [notify],
    );

    return { toasts, notify, error, success, dismiss };
}
