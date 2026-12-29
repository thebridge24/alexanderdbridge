"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

interface BottomPanelProps {
  isOpen: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}

const subscribeNever = () => () => {};

/** Slides up from the bottom on phones and sits centred on larger screens. */
export function BottomPanel({ isOpen, onClose, label, children }: BottomPanelProps) {
  // Portals need document, which doesn't exist during server rendering
  const isClient = useSyncExternalStore(subscribeNever, () => true, () => false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100000] flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ y: 48 }}
            animate={{ y: 0 }}
            exit={{ y: 48 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-neutral-950 p-5 pb-8 text-white sm:max-w-sm sm:rounded-3xl sm:pb-5"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
