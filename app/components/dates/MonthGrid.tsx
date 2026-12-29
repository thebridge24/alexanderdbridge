import { MONTH_NAMES } from "@/lib/dates/calendar";

interface MonthGridProps {
  /** The highlighted month (0 = January), if it is in the year being shown. */
  selected?: number;
  isDisabled?: (month: number) => boolean;
  onSelect: (month: number) => void;
}

export function MonthGrid({ selected, isDisabled, onSelect }: MonthGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {MONTH_NAMES.map((name, month) => (
        <button
          key={name}
          type="button"
          aria-pressed={selected === month}
          disabled={isDisabled?.(month)}
          onClick={() => onSelect(month)}
          className={`cursor-pointer rounded-2xl py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-25 ${
            selected === month ? "bg-red-600 text-white" : "bg-neutral-900 text-neutral-200 hover:bg-neutral-800"
          }`}
        >
          {name.slice(0, 3)}
        </button>
      ))}
    </div>
  );
}
