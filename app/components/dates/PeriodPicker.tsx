"use client";

import { useState } from "react";
import { FiCalendar, FiChevronDown } from "react-icons/fi";
import { getPeriodLabel, getPeriodRange, type Period } from "@/lib/dates/period";
import { BottomPanel } from "./BottomPanel";
import { DateField } from "./DateField";
import { MonthGrid } from "./MonthGrid";
import { StepHeader } from "./StepHeader";

interface PeriodPickerProps {
  value: Period;
  onChange: (period: Period) => void;
}

const SHORTCUTS: Period[] = [{ kind: "all" }, { kind: "today" }, { kind: "week" }];

const RANGE_FIELD = "w-full rounded-2xl bg-neutral-900 px-4 py-3 text-xs font-semibold text-white";

function getStartingYear(period: Period): number {
  if (period.kind === "month" || period.kind === "year") return period.year;
  return new Date().getFullYear();
}

/** Filter for admin screens: a whole year, any month in it, a shortcut, or an exact range. */
export function PeriodPicker({ value, onChange }: PeriodPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [year, setYear] = useState(() => getStartingYear(value));

  const open = () => {
    setYear(getStartingYear(value));
    setIsOpen(true);
  };
  const choose = (period: Period) => {
    onChange(period);
    setIsOpen(false);
  };

  const range = value.kind === "custom" ? value : { from: "", to: "" };
  const setRange = (next: { from: string; to: string }) =>
    onChange(next.from || next.to ? { kind: "custom", ...next } : { kind: "all" });

  const isWholeYear = value.kind === "year" && value.year === year;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        className="flex w-fit cursor-pointer items-center gap-2.5 rounded-full border border-neutral-800 bg-neutral-900 px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-neutral-800"
      >
        <FiCalendar className="text-primary" size={14} />
        {getPeriodLabel(value)}
        <FiChevronDown className="text-neutral-400" size={14} />
      </button>

      <BottomPanel isOpen={isOpen} onClose={() => setIsOpen(false)} label="Choose a period">
        <div className="mb-5 grid grid-cols-3 gap-2">
          {SHORTCUTS.map((shortcut) => (
            <button
              key={shortcut.kind}
              type="button"
              aria-pressed={value.kind === shortcut.kind}
              onClick={() => choose(shortcut)}
              className={`cursor-pointer rounded-full py-2.5 text-xs font-bold transition-colors ${
                value.kind === shortcut.kind ? "bg-white text-black" : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800"
              }`}
            >
              {getPeriodLabel(shortcut)}
            </button>
          ))}
        </div>

        <StepHeader unit="year" onPrevious={() => setYear(year - 1)} onNext={() => setYear(year + 1)}>
          <button
            type="button"
            aria-pressed={isWholeYear}
            onClick={() => choose({ kind: "year", year })}
            className={`cursor-pointer rounded-full px-5 py-2 text-sm font-bold tabular-nums transition-colors ${
              isWholeYear ? "bg-red-600 text-white" : "bg-neutral-900 text-white hover:bg-neutral-800"
            }`}
          >
            All of {year}
          </button>
        </StepHeader>
        <MonthGrid
          selected={value.kind === "month" && value.year === year ? value.month : undefined}
          onSelect={(month) => choose({ kind: "month", year, month })}
        />

        <p className="mb-2 mt-5 text-xs font-semibold text-neutral-400">Exact dates</p>
        <div className="grid grid-cols-2 gap-2">
          <DateField
            label="From"
            value={range.from}
            max={range.to}
            onChange={(from) => setRange({ from, to: range.to })}
            className={RANGE_FIELD}
          />
          <DateField
            label="To"
            value={range.to}
            min={range.from}
            onChange={(to) => setRange({ from: range.from, to })}
            className={RANGE_FIELD}
          />
        </div>
        {value.kind !== "all" && (
          <p className="mt-3 text-center text-xs text-neutral-500">
            {[getPeriodRange(value).from, getPeriodRange(value).to].filter(Boolean).join(" to ")}
          </p>
        )}
      </BottomPanel>
    </>
  );
}
