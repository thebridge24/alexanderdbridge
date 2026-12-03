"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoClose, IoChevronDown, IoCheckmark } from "react-icons/io5";
import { FiRepeat } from "react-icons/fi";
import { FormInput, FormTextarea } from "@/app/components/ui/FormInput";
import { Dropdown } from "@/app/components/ui/Dropdown";
import {
  RecurringExpenseConfig,
  RecurringCurrency,
  RecurringFrequency,
  EXPENSE_CATEGORIES,
  CURRENCY_OPTIONS,
  FREQUENCY_OPTIONS,
  DEFAULT_REMINDER_DAYS,
  convertToNgn,
  getTodayLocalIsoDate,
} from "../lib/recurringExpensesStorage";

interface RecurringExpenseFormModalProps {
  isOpen: boolean;
  editingExpense: RecurringExpenseConfig | null;
  globalExchangeRate: number;
  onClose: () => void;
  onSave: (values: {
    name: string;
    description: string;
    amount: number;
    currency: RecurringCurrency;
    exchangeRate: number;
    amountNgn: number;
    frequency: RecurringFrequency;
    category: string;
    nextDueDate: string;
    reminderDays: number;
  }) => void;
}

export default function RecurringExpenseFormModal({
  isOpen,
  editingExpense,
  globalExchangeRate,
  onClose,
  onSave,
}: RecurringExpenseFormModalProps) {
  // ============================================================================
  // DATA AT THE TOP
  // ============================================================================
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<RecurringCurrency>("USD");
  const [exchangeRate, setExchangeRate] = useState(String(globalExchangeRate));
  const [frequency, setFrequency] = useState<RecurringFrequency>("Monthly");
  const [category, setCategory] = useState("Hosting");
  const [nextDueDate, setNextDueDate] = useState(getTodayLocalIsoDate());
  const [reminderDays, setReminderDays] = useState(String(DEFAULT_REMINDER_DAYS));

  // ============================================================================
  // LOGIC AT THE BOTTOM
  // ============================================================================
  useEffect(() => {
    if (!isOpen) return;
    if (editingExpense) {
      setName(editingExpense.name);
      setDescription(editingExpense.description);
      setAmount(String(editingExpense.amount));
      setCurrency(editingExpense.currency);
      setExchangeRate(String(editingExpense.exchangeRate || globalExchangeRate));
      setFrequency(editingExpense.frequency);
      setCategory(editingExpense.category || "Operations");
      setNextDueDate(editingExpense.nextDueDate);
      setReminderDays(String(editingExpense.reminderDays ?? DEFAULT_REMINDER_DAYS));
    } else {
      setName("");
      setDescription("");
      setAmount("");
      setCurrency("USD");
      setExchangeRate(String(globalExchangeRate));
      setFrequency("Monthly");
      setCategory("Hosting");
      setNextDueDate(getTodayLocalIsoDate());
      setReminderDays(String(DEFAULT_REMINDER_DAYS));
    }
  }, [isOpen, editingExpense, globalExchangeRate]);

  if (!isOpen) return null;

  const numericAmount = parseFloat(amount) || 0;
  const numericRate = parseFloat(exchangeRate) || globalExchangeRate;
  const previewNgn = convertToNgn(numericAmount, currency, numericRate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedReminder = Math.max(0, parseInt(reminderDays, 10) || 0);

    onSave({
      name: name.trim(),
      description: description.trim(),
      amount: Math.max(0, numericAmount),
      currency,
      exchangeRate: numericRate > 0 ? numericRate : globalExchangeRate,
      amountNgn: previewNgn,
      frequency,
      category,
      nextDueDate,
      reminderDays: parsedReminder,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-999 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-4xl bg-neutral-950 border border-neutral-800 p-6 shadow-2xl z-10 text-left space-y-5"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 size-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <IoClose className="size-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center shrink-0">
              <FiRepeat className="size-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {editingExpense
                  ? "Edit Recurring Expense"
                  : "Add Recurring Expense"}
              </h3>
              <p className="text-xs font-mono text-neutral-400">
                {editingExpense
                  ? "Payment history is preserved when updating schedule or rate."
                  : "Configure recurring billing cycle, currency, and reminder window."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Expense Name"
              placeholder="e.g. VPS 1 or Domain Renewal"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <FormTextarea
              label="Description"
              placeholder="What this recurring expense covers..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                label="Amount"
                type="number"
                step="any"
                placeholder="20"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  Currency
                </label>
                <Dropdown
                  align="left"
                  className="w-full"
                  contentClassName="w-full min-w-0"
                  trigger={
                    <div className="w-full flex items-center justify-between gap-2 bg-neutral-900 border-b border-white/15 text-sm font-semibold text-white py-2 px-2 cursor-pointer hover:bg-neutral-800 transition-colors">
                      <span>
                        {CURRENCY_OPTIONS.find((c) => c.value === currency)?.label}
                      </span>
                      <IoChevronDown className="size-4 text-neutral-400 shrink-0" />
                    </div>
                  }
                >
                  <div className="p-1">
                    {CURRENCY_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setCurrency(option.value)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors ${
                          currency === option.value
                            ? "bg-white/10 text-white"
                            : "text-neutral-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span>{option.label}</span>
                        {currency === option.value && (
                          <IoCheckmark className="size-4 text-red-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </Dropdown>
              </div>

              <FormInput
                label="Exchange Rate (₦/$)"
                type="number"
                step="any"
                placeholder="1382"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                required
              />
            </div>

            <div className="p-3 rounded-2xl bg-neutral-900/70 border border-neutral-800 flex items-center justify-between text-xs font-mono">
              <span className="text-neutral-400">Calculated Naira Equivalent:</span>
              <span className="text-white font-bold">
                ₦{previewNgn.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  Frequency
                </label>
                <Dropdown
                  align="left"
                  className="w-full"
                  contentClassName="w-full min-w-0"
                  trigger={
                    <div className="w-full flex items-center justify-between gap-2 bg-neutral-900 border-b border-white/15 text-sm font-semibold text-white py-2 px-2 cursor-pointer hover:bg-neutral-800 transition-colors">
                      <span>{frequency}</span>
                      <IoChevronDown className="size-4 text-neutral-400 shrink-0" />
                    </div>
                  }
                >
                  <div className="p-1">
                    {FREQUENCY_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFrequency(option.value)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors ${
                          frequency === option.value
                            ? "bg-white/10 text-white"
                            : "text-neutral-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span>{option.label}</span>
                        {frequency === option.value && (
                          <IoCheckmark className="size-4 text-red-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </Dropdown>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  Category
                </label>
                <Dropdown
                  align="left"
                  className="w-full"
                  contentClassName="w-full min-w-0"
                  trigger={
                    <div className="w-full flex items-center justify-between gap-2 bg-neutral-900 border-b border-white/15 text-sm font-semibold text-white py-2 px-2 cursor-pointer hover:bg-neutral-800 transition-colors">
                      <span>
                        {EXPENSE_CATEGORIES.find((item) => item.value === category)
                          ?.label || category}
                      </span>
                      <IoChevronDown className="size-4 text-neutral-400 shrink-0" />
                    </div>
                  }
                >
                  <div className="p-1">
                    {EXPENSE_CATEGORIES.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setCategory(option.value)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors ${
                          category === option.value
                            ? "bg-white/10 text-white"
                            : "text-neutral-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span>{option.label}</span>
                        {category === option.value && (
                          <IoCheckmark className="size-4 text-red-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </Dropdown>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Next Due Date"
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                required
              />

              <FormInput
                label="Advance Reminder (Days)"
                type="number"
                min="0"
                placeholder="7"
                value={reminderDays}
                onChange={(e) => setReminderDays(e.target.value)}
                required
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex-1 py-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/50 transition-all cursor-pointer"
              >
                <span>
                  {editingExpense ? "Save Changes" : "Add Recurring Expense"}
                </span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
