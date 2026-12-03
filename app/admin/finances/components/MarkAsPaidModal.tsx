/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoClose, IoChevronDown, IoCheckmark } from "react-icons/io5";
import { FiCheckCircle } from "react-icons/fi";
import { FormInput, FormTextarea } from "@/app/components/ui/FormInput";
import { Dropdown } from "@/app/components/ui/Dropdown";
import {
  RecurringExpenseConfig,
  EXPENSE_CATEGORIES,
  getTodayLocalIsoDate,
  calculateNextDueDate,
  buildBillingPeriodLabel,
  isCurrentCyclePaid,
} from "../lib/recurringExpensesStorage";

interface MarkAsPaidModalProps {
  isOpen: boolean;
  expense: RecurringExpenseConfig | null;
  onClose: () => void;
  onConfirmPaid: (payload: {
    expenseId: string;
    title: string;
    amountNgn: number;
    originalAmount: number;
    category: string;
    date: string;
    narration: string;
    billingPeriod: string;
    nextDueDate: string;
  }) => Promise<void>;
}

export default function MarkAsPaidModal({
  isOpen,
  expense,
  onClose,
  onConfirmPaid,
}: MarkAsPaidModalProps) {
  // ============================================================================
  // DATA AT THE TOP
  // ============================================================================
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [amountNgn, setAmountNgn] = useState("");
  const [originalAmount, setOriginalAmount] = useState("");
  const [category, setCategory] = useState("Hosting");
  const [paymentDate, setPaymentDate] = useState(getTodayLocalIsoDate());
  const [narration, setNarration] = useState("");
  const [billingPeriod, setBillingPeriod] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");

  // ============================================================================
  // LOGIC AT THE BOTTOM
  // ============================================================================
  useEffect(() => {
    if (isOpen && expense) {
      const computedNextDue = calculateNextDueDate(
        expense.nextDueDate,
        expense.frequency,
      );
      const computedPeriod = buildBillingPeriodLabel(
        expense.nextDueDate,
        expense.frequency,
      );

      setTitle(expense.name);
      setAmountNgn(String(expense.amountNgn));
      setOriginalAmount(String(expense.amount));
      setCategory(expense.category || "Operations");
      setPaymentDate(getTodayLocalIsoDate());
      setNarration(
        expense.description
          ? `${expense.description} — Billing period: ${computedPeriod}`
          : `${expense.name} payment for billing period ${computedPeriod}.`,
      );
      setBillingPeriod(computedPeriod);
      setNextDueDate(computedNextDue);
      setErrorMsg(null);
    }
  }, [isOpen, expense]);

  if (!isOpen || !expense) return null;

  const alreadyPaid = isCurrentCyclePaid(expense);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (alreadyPaid) {
      setErrorMsg(
        `This billing cycle (${expense.nextDueDate}) has already been marked as paid.`,
      );
      return;
    }

    const parsedNgn = parseFloat(amountNgn);
    if (!Number.isFinite(parsedNgn) || parsedNgn <= 0) {
      setErrorMsg("Please enter a valid positive amount in Naira.");
      return;
    }

    const parsedOriginal = parseFloat(originalAmount);

    setSubmitting(true);
    try {
      await onConfirmPaid({
        expenseId: expense.id,
        title: title.trim() || expense.name,
        amountNgn: parsedNgn,
        originalAmount: Number.isFinite(parsedOriginal)
          ? parsedOriginal
          : expense.amount,
        category,
        date: paymentDate,
        narration: narration.trim(),
        billingPeriod: billingPeriod.trim(),
        nextDueDate,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to record payment.");
    } finally {
      setSubmitting(false);
    }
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
              <FiCheckCircle className="size-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Mark Recurring Expense as Paid
              </h3>
              <p className="text-xs font-mono text-neutral-400">
                {expense.frequency} cycle · Due {expense.nextDueDate}
              </p>
            </div>
          </div>

          {alreadyPaid && (
            <div className="p-3 rounded-2xl bg-amber-950/50 border border-amber-800/60 text-xs text-amber-300 font-mono">
              Current billing cycle ({expense.nextDueDate}) is already marked as
              Paid to prevent duplicate entries.
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-2xl bg-red-950/60 border border-red-800/60 text-xs text-red-300 font-mono">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Expense Title"
              placeholder="e.g. Domain Renewal"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Amount in Naira (₦)"
                type="number"
                step="any"
                placeholder="27640"
                value={amountNgn}
                onChange={(e) => setAmountNgn(e.target.value)}
                required
              />

              <FormInput
                label={`Original Currency Amount (${expense.currency})`}
                type="number"
                step="any"
                placeholder={String(expense.amount)}
                value={originalAmount}
                onChange={(e) => setOriginalAmount(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

              <FormInput
                label="Payment Date"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Billing Period"
                placeholder="e.g. 2026-12-02 to 2027-12-02"
                value={billingPeriod}
                onChange={(e) => setBillingPeriod(e.target.value)}
                required
              />

              <FormInput
                label="Next Due Date"
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                required
              />
            </div>

            <FormTextarea
              label="Narration / Purpose"
              placeholder="Detailed explanation of the payment..."
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              required
            />

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || alreadyPaid}
                className="flex-1 py-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/50 transition-all cursor-pointer disabled:opacity-50"
              >
                <span>
                  {submitting
                    ? "Recording Payment..."
                    : alreadyPaid
                      ? "Already Paid"
                      : "Confirm & Record Expense"}
                </span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
