"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoClose } from "react-icons/io5";
import { FiClock, FiCalendar } from "react-icons/fi";
import { formatDate } from "@/lib/format-date";
import { RecurringExpenseConfig } from "../lib/recurringExpensesStorage";

interface PaymentHistoryModalProps {
  isOpen: boolean;
  expense: RecurringExpenseConfig | null;
  onClose: () => void;
}

export default function PaymentHistoryModal({
  isOpen,
  expense,
  onClose,
}: PaymentHistoryModalProps) {
  if (!isOpen || !expense) return null;

  const history = [...(expense.paymentHistory || [])].reverse();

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
          className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-4xl bg-neutral-950 border border-neutral-800 p-6 shadow-2xl z-10 text-left space-y-5"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 size-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <IoClose className="size-4" />
          </button>

          <div className="flex items-center gap-3 pr-8">
            <div className="size-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center shrink-0">
              <FiClock className="size-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Payment History · {expense.name}
              </h3>
              <p className="text-xs font-mono text-neutral-400">
                {history.length} recorded payment
                {history.length === 1 ? "" : "s"} · Next due:{" "}
                {formatDate(expense.nextDueDate)}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1">
            {history.length === 0 ? (
              <div className="p-8 rounded-3xl bg-neutral-900/50 border border-neutral-800/80 text-center text-xs text-neutral-400 font-mono">
                No payments recorded for {expense.name} yet.
              </div>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">
                      {item.expenseTitle}
                    </span>
                    <span className="font-mono font-bold text-sm text-red-400">
                      -₦{Number(item.amountPaidNgn || 0).toLocaleString()}
                      {item.currency === "USD" && (
                        <span className="text-[11px] text-neutral-400 font-normal ml-1.5">
                          (${item.originalAmount} @ ₦{item.exchangeRate})
                        </span>
                      )}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-300">
                    {item.narration || "No narration provided."}
                  </p>

                  <div className="pt-2 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-400">
                    <span className="flex items-center gap-1">
                      <FiCalendar className="size-3 text-neutral-500" />
                      Paid: {formatDate(item.paymentDate)}
                    </span>
                    <span>Period: {item.billingPeriod}</span>
                    {item.financeRecordId && (
                      <span className="text-neutral-500">
                        Record ID: {item.financeRecordId}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-200 font-bold text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
