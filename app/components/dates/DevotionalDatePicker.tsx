"use client";

import { useMemo, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { MONTH_NAMES, monthOf, parseDateKey } from "@/lib/dates/calendar";
import { BottomPanel } from "./BottomPanel";
import { CalendarPicker } from "./CalendarPicker";

interface DevotionalDatePickerProps {
  /** The devotional being read, "YYYY-MM-DD". */
  value: string;
  today: string;
  /** Every day that has a devotional, oldest first. */
  dates: string[];
  isRead: (dateKey: string) => boolean;
  onSelect: (dateKey: string) => void;
}

/** Month and year above the day strip. Opens a calendar to jump to any published devotional. */
export function DevotionalDatePicker({ value, today, dates, isRead, onSelect }: DevotionalDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const available = useMemo(() => new Set(dates), [dates]);
  const current = monthOf(parseDateKey(value) ?? new Date());

  const go = (dateKey: string) => {
    setIsOpen(false);
    if (dateKey !== value) onSelect(dateKey);
  };

  return (
    <div className="flex items-center justify-between px-1">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="flex min-h-11 cursor-pointer items-center gap-1.5 text-lg font-bold text-white"
      >
        {MONTH_NAMES[current.month]} {current.year}
        <FiChevronDown size={17} className="text-neutral-400" />
      </button>

      {value !== today && available.has(today) && (
        <button
          type="button"
          onClick={() => go(today)}
          className="cursor-pointer rounded-full bg-neutral-900 px-4 py-2 text-xs font-bold text-white hover:bg-neutral-800"
        >
          Today
        </button>
      )}

      <BottomPanel isOpen={isOpen} onClose={() => setIsOpen(false)} label="Choose a devotional date">
        <CalendarPicker
          value={value}
          min={dates[0]}
          max={today}
          onSelect={go}
          isDayDisabled={(dateKey) => !available.has(dateKey)}
          isDayMarked={isRead}
          markedLabel="Read"
        />
      </BottomPanel>
    </div>
  );
}
