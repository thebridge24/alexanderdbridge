"use client";

import { useState } from "react";
import { FiCalendar } from "react-icons/fi";
import { formatDateKey } from "@/lib/dates/calendar";
import { BottomPanel } from "./BottomPanel";
import { CalendarPicker, type CalendarPickerProps } from "./CalendarPicker";

interface DateFieldProps extends Omit<CalendarPickerProps, "onSelect"> {
  onChange: (dateKey: string) => void;
  label?: string;
  required?: boolean;
  className?: string;
}

/** Form field for one day. Replaces the browser's own date input so every screen picks dates the same way. */
export function DateField({
  value,
  onChange,
  label = "Choose a date",
  required = false,
  className = "",
  ...calendar
}: DateFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={value ? `${label}: ${formatDateKey(value)}` : label}
        onClick={() => setIsOpen(true)}
        className={`flex cursor-pointer items-center justify-between gap-3 text-left ${className}`}
      >
        <span className={value ? "" : "text-neutral-500"}>{value ? formatDateKey(value) : "Select date"}</span>
        <FiCalendar className="shrink-0 text-neutral-400" size={15} />
      </button>

      {/* Lets the browser block submitting a form while a required date is empty */}
      {required && (
        <input
          required
          tabIndex={-1}
          aria-hidden="true"
          value={value}
          onChange={() => {}}
          className="pointer-events-none absolute bottom-0 left-4 size-px opacity-0"
        />
      )}

      <BottomPanel isOpen={isOpen} onClose={close} label={label}>
        <CalendarPicker
          {...calendar}
          value={value}
          onSelect={(dateKey) => {
            onChange(dateKey);
            close();
          }}
        />
        {!required && value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              close();
            }}
            className="mt-3 w-full cursor-pointer rounded-full py-2.5 text-xs font-bold text-neutral-400 hover:text-white"
          >
            Clear date
          </button>
        )}
      </BottomPanel>
    </div>
  );
}
