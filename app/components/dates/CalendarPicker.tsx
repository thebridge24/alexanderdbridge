"use client";

import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import {
  MONTH_NAMES,
  WEEKDAY_LABELS,
  addMonths,
  getMonthCells,
  monthOf,
  parseDateKey,
  toDateKey,
  toMonthKey,
} from "@/lib/dates/calendar";
import { MonthGrid } from "./MonthGrid";
import { StepHeader } from "./StepHeader";

export interface CalendarPickerProps {
  /** Selected day, "YYYY-MM-DD", or "" for none. */
  value: string;
  onSelect: (dateKey: string) => void;
  min?: string;
  max?: string;
  isDayDisabled?: (dateKey: string) => boolean;
  /** Days that get a dot underneath. */
  isDayMarked?: (dateKey: string) => boolean;
  markedLabel?: string;
}

/** Pick a day. Tapping the title jumps to any month of any year. */
export function CalendarPicker({
  value,
  onSelect,
  min = "",
  max = "",
  isDayDisabled,
  isDayMarked,
  markedLabel,
}: CalendarPickerProps) {
  const today = toDateKey();
  const [visible, setVisible] = useState(() => monthOf(parseDateKey(value) ?? new Date()));
  const [isChoosingMonth, setIsChoosingMonth] = useState(false);

  const isOutOfRange = (key: string, length: number) =>
    (min !== "" && key < min.slice(0, length)) || (max !== "" && key > max.slice(0, length));
  const isMonthOut = (amount: number) => isOutOfRange(toMonthKey(addMonths(visible, amount)), 7);
  const isYearOut = (amount: number) => isOutOfRange(String(visible.year + amount), 4);

  if (isChoosingMonth) {
    const selected = parseDateKey(value);
    return (
      <div>
        <StepHeader
          unit="year"
          canGoBack={!isYearOut(-1)}
          canGoForward={!isYearOut(1)}
          onPrevious={() => setVisible({ ...visible, year: visible.year - 1 })}
          onNext={() => setVisible({ ...visible, year: visible.year + 1 })}
        >
          <span className="text-lg font-bold tabular-nums">{visible.year}</span>
        </StepHeader>
        <MonthGrid
          selected={selected?.getFullYear() === visible.year ? selected.getMonth() : undefined}
          isDisabled={(month) => isOutOfRange(toMonthKey({ year: visible.year, month }), 7)}
          onSelect={(month) => {
            setVisible({ year: visible.year, month });
            setIsChoosingMonth(false);
          }}
        />
      </div>
    );
  }

  const isDisabled = (key: string) => isOutOfRange(key, 10) || Boolean(isDayDisabled?.(key));

  return (
    <div>
      <StepHeader
        unit="month"
        canGoBack={!isMonthOut(-1)}
        canGoForward={!isMonthOut(1)}
        onPrevious={() => setVisible(addMonths(visible, -1))}
        onNext={() => setVisible(addMonths(visible, 1))}
      >
        <button
          type="button"
          onClick={() => setIsChoosingMonth(true)}
          className="flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-lg font-bold transition-colors hover:bg-neutral-900"
        >
          {MONTH_NAMES[visible.month]} {visible.year}
          <FiChevronDown size={16} className="text-neutral-400" />
        </button>
      </StepHeader>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAY_LABELS.map((label, index) => (
          <span key={index} className="pb-1 text-xs font-semibold text-neutral-500">
            {label}
          </span>
        ))}
        {getMonthCells(visible).map((key, index) =>
          key === null ? (
            <span key={`blank-${index}`} />
          ) : (
            <button
              key={key}
              type="button"
              aria-label={key}
              aria-pressed={key === value}
              disabled={isDisabled(key)}
              onClick={() => onSelect(key)}
              className={`relative mx-auto grid size-11 cursor-pointer place-items-center rounded-full text-sm font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:text-neutral-700 ${
                key === value
                  ? "bg-red-600 text-white"
                  : `text-neutral-100 enabled:hover:bg-neutral-800 ${key === today ? "ring-1 ring-red-600" : ""}`
              }`}
            >
              {Number(key.slice(8))}
              {isDayMarked?.(key) && (
                <span
                  className={`absolute bottom-1.5 size-1 rounded-full ${key === value ? "bg-white" : "bg-red-500"}`}
                />
              )}
            </button>
          ),
        )}
      </div>

      <div className="mt-4 flex min-h-9 items-center justify-between">
        <span className="flex items-center gap-2 text-xs text-neutral-400">
          {markedLabel && (
            <>
              <span className="size-1.5 rounded-full bg-red-500" /> {markedLabel}
            </>
          )}
        </span>
        <button
          type="button"
          disabled={isDisabled(today)}
          onClick={() => onSelect(today)}
          className="cursor-pointer rounded-full bg-neutral-900 px-4 py-2 text-xs font-bold hover:bg-neutral-800 disabled:hidden"
        >
          Today
        </button>
      </div>
    </div>
  );
}
