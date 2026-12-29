import type { ReactNode } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface StepHeaderProps {
  children: ReactNode;
  unit: string;
  onPrevious: () => void;
  onNext: () => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
}

const ARROW =
  "grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-neutral-900 text-neutral-200 transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-30";

/** A title with previous / next arrows, shared by the day, month and year views. */
export function StepHeader({
  children,
  unit,
  onPrevious,
  onNext,
  canGoBack = true,
  canGoForward = true,
}: StepHeaderProps) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <button type="button" aria-label={`Previous ${unit}`} disabled={!canGoBack} onClick={onPrevious} className={ARROW}>
        <FiChevronLeft size={18} />
      </button>
      {children}
      <button type="button" aria-label={`Next ${unit}`} disabled={!canGoForward} onClick={onNext} className={ARROW}>
        <FiChevronRight size={18} />
      </button>
    </div>
  );
}
