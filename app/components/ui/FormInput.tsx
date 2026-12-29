"use client";

import React from "react";
import { DateField } from "@/app/components/dates/DateField";

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function FormInput({ label, className = "", ...props }: FormInputProps) {
  return (
    <div className="space-y-1.5 w-full">
      <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400">
        {label}
      </label>
      <input
        {...props}
        className={`w-full bg-transparent text-sm font-semibold text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors ${className}`}
      />
    </div>
  );
}

interface FormDateProps {
  label: string;
  value: string;
  onChange: (dateKey: string) => void;
  required?: boolean;
}

export function FormDate({ label, ...props }: FormDateProps) {
  return (
    <div className="space-y-1.5 w-full">
      <span className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400">
        {label}
      </span>
      <DateField
        {...props}
        label={label}
        className="w-full border-b border-white/15 pb-2 text-sm font-semibold text-white transition-colors hover:border-primary"
      />
    </div>
  );
}

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

export function FormTextarea({ label, className = "", ...props }: FormTextareaProps) {
  return (
    <div className="space-y-1.5 w-full">
      <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400">
        {label}
      </label>
      <textarea
        {...props}
        rows={3}
        className={`w-full bg-black/40 text-sm font-semibold text-white p-3 border-b border-white/15 focus:border-primary outline-none transition-colors resize-y min-h-20 ${className}`}
      />
    </div>
  );
}