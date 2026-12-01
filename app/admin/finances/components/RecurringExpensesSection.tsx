/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  FiPlus,
  FiRepeat,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiEdit2,
  FiTrash2,
  FiList,
} from "react-icons/fi";
import { formatDate } from "@/lib/format-date";
import {
  DEFAULT_USD_TO_NGN_RATE,
  RecurringExpenseConfig,
  RecurringExpenseStatus,
  RecurringCurrency,
  RecurringFrequency,
  loadRecurringExpensesStore,
  saveRecurringExpensesStore,
  convertToNgn,
  calculateRecurringStatus,
  getDayDifferenceFromToday,
  getMonthlyNormalizedNgn,
  getYearlyProjectedNgn,
  getCycleKey,
  getTodayLocalIsoDate,
} from "../lib/recurringExpensesStorage";
import MarkAsPaidModal from "./MarkAsPaidModal";
import RecurringExpenseFormModal from "./RecurringExpenseFormModal";
import PaymentHistoryModal from "./PaymentHistoryModal";

interface RecurringExpensesSectionProps {
  onPaymentRecorded: () => Promise<void> | void;
}

export default function RecurringExpensesSection({
  onPaymentRecorded,
}: RecurringExpensesSectionProps) {
  // ============================================================================
  // DATA AT THE TOP
  // ============================================================================
  const [hydrated, setHydrated] = useState(false);
  const [exchangeRate, setExchangeRate] = useState<number>(
    DEFAULT_USD_TO_NGN_RATE,
  );
  const [rateInput, setRateInput] = useState<string>(
    String(DEFAULT_USD_TO_NGN_RATE),
  );
  const [expenses, setExpenses] = useState<RecurringExpenseConfig[]>([]);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] =
    useState<RecurringExpenseConfig | null>(null);

  const [payingExpense, setPayingExpense] =
    useState<RecurringExpenseConfig | null>(null);
  const [historyExpense, setHistoryExpense] =
    useState<RecurringExpenseConfig | null>(null);

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [bannerNotice, setBannerNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const statusBadgeStyles: Record<RecurringExpenseStatus, string> = {
    Paid: "bg-emerald-950/80 text-emerald-300 border-emerald-800/60",
    "To Be Paid": "bg-amber-950/70 text-amber-300 border-amber-800/60",
    Due: "bg-red-950/80 text-red-300 border-red-700/70",
    Overdue: "bg-red-950 text-red-400 border-red-600/80",
  };

  // ============================================================================
  // LOGIC AT THE BOTTOM
  // ============================================================================
  useEffect(() => {
    const store = loadRecurringExpensesStore();
    setExchangeRate(store.exchangeRate);
    setRateInput(String(store.exchangeRate));
    setExpenses(store.expenses);
    setHydrated(true);
  }, []);

  const persistExpenses = (
    nextExpenses: RecurringExpenseConfig[],
    nextRate: number = exchangeRate,
  ) => {
    setExpenses(nextExpenses);
    setExchangeRate(nextRate);
    saveRecurringExpensesStore({
      version: 1,
      exchangeRate: nextRate,
      expenses: nextExpenses,
    });
  };

  const handleApplyExchangeRate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRate = parseFloat(rateInput);
    if (!Number.isFinite(parsedRate) || parsedRate <= 0) {
      setBannerNotice({
        type: "error",
        message: "Please enter a valid exchange rate greater than 0.",
      });
      return;
    }

    const updated = expenses.map((item) => {
      const nextItemRate =
        item.currency === "USD" ? parsedRate : item.exchangeRate || parsedRate;
      return {
        ...item,
        exchangeRate: nextItemRate,
        amountNgn: convertToNgn(item.amount, item.currency, nextItemRate),
        updatedAt: new Date().toISOString(),
      };
    });

    persistExpenses(updated, parsedRate);
    setBannerNotice({
      type: "success",
      message: `Exchange rate updated to ₦${parsedRate.toLocaleString()} / USD and NGN equivalents recalculated.`,
    });
  };

  const handleSaveRecurringForm = (values: {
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
  }) => {
    const nowIso = new Date().toISOString();

    if (editingExpense) {
      const updated = expenses.map((item) => {
        if (item.id !== editingExpense.id) return item;
        const cycleChanged = item.nextDueDate !== values.nextDueDate;
        return {
          ...item,
          name: values.name,
          description: values.description,
          amount: values.amount,
          currency: values.currency,
          exchangeRate: values.exchangeRate,
          amountNgn: values.amountNgn,
          frequency: values.frequency,
          category: values.category,
          nextDueDate: values.nextDueDate,
          reminderDays: values.reminderDays,
          lastPaidCycleKey: cycleChanged ? undefined : item.lastPaidCycleKey,
          paymentHistory: item.paymentHistory || [],
          updatedAt: nowIso,
        };
      });
      persistExpenses(updated, values.exchangeRate);
      setBannerNotice({
        type: "success",
        message: `Updated recurring expense "${values.name}".`,
      });
    } else {
      const newExpense: RecurringExpenseConfig = {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: values.name,
        description: values.description,
        amount: values.amount,
        currency: values.currency,
        exchangeRate: values.exchangeRate,
        amountNgn: values.amountNgn,
        frequency: values.frequency,
        category: values.category,
        lastBillingDate: getTodayLocalIsoDate(),
        nextDueDate: values.nextDueDate,
        reminderDays: values.reminderDays,
        paymentHistory: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      persistExpenses([...expenses, newExpense], values.exchangeRate);
      setBannerNotice({
        type: "success",
        message: `Added recurring expense "${values.name}".`,
      });
    }

    setEditingExpense(null);
  };

  const handleConfirmDelete = (id: string) => {
    const target = expenses.find((item) => item.id === id);
    const updated = expenses.filter((item) => item.id !== id);
    persistExpenses(updated, exchangeRate);
    setPendingDeleteId(null);
    setBannerNotice({
      type: "success",
      message: `Removed recurring expense "${target?.name || "Expense"}".`,
    });
  };

  const handleConfirmMarkAsPaid = async (payload: {
    expenseId: string;
    title: string;
    amountNgn: number;
    originalAmount: number;
    category: string;
    date: string;
    narration: string;
    billingPeriod: string;
    nextDueDate: string;
  }) => {
    const target = expenses.find((item) => item.id === payload.expenseId);
    if (!target) {
      throw new Error("Recurring expense not found.");
    }

    const res = await fetch("/api/admin/finances/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: payload.title,
        amount: payload.amountNgn,
        category: payload.category,
        narration: payload.narration,
        date: payload.date,
        type: "expense",
      }),
    });

    if (!res.ok) {
      let apiError = "Failed to record expense in finances API.";
      try {
        const errBody = await res.json();
        if (errBody?.error || errBody?.message) {
          apiError = errBody.error || errBody.message;
        }
      } catch {
        // Ignore JSON parse error
      }
      throw new Error(apiError);
    }

    let createdRecordId: string | undefined;
    try {
      const data = await res.json();
      createdRecordId =
        data?.id || data?.record?.id || data?.data?.id || undefined;
    } catch {
      createdRecordId = undefined;
    }

    const paidCycleKey = getCycleKey(target);
    const nowIso = new Date().toISOString();

    const updatedExpenses = expenses.map((item) => {
      if (item.id !== target.id) return item;
      const newHistoryEntry = {
        id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        paymentDate: payload.date,
        amountPaidNgn: payload.amountNgn,
        originalAmount: payload.originalAmount,
        currency: item.currency,
        exchangeRate: item.exchangeRate,
        expenseTitle: payload.title,
        narration: payload.narration,
        billingPeriod: payload.billingPeriod,
        nextDueDateAfterPayment: payload.nextDueDate,
        financeRecordId: createdRecordId,
        recordedAt: nowIso,
      };

      return {
        ...item,
        lastBillingDate: payload.date,
        nextDueDate: payload.nextDueDate,
        lastPaidCycleKey: paidCycleKey,
        paymentHistory: [...(item.paymentHistory || []), newHistoryEntry],
        updatedAt: nowIso,
      };
    });

    persistExpenses(updatedExpenses, exchangeRate);
    await onPaymentRecorded();
    setPayingExpense(null);
    setBannerNotice({
      type: "success",
      message: `"${payload.title}" recorded as paid (₦${payload.amountNgn.toLocaleString()}) and next due date set to ${formatDate(payload.nextDueDate)}.`,
    });
  };

  const summary = useMemo(() => {
    const enriched = expenses.map((exp) => ({
      expense: exp,
      status: calculateRecurringStatus(exp),
      daysDiff: getDayDifferenceFromToday(exp.nextDueDate),
      monthlyNgn: getMonthlyNormalizedNgn(exp),
      yearlyNgn: getYearlyProjectedNgn(exp),
    }));

    const totalMonthlyNgn = enriched.reduce(
      (sum, item) => sum + item.monthlyNgn,
      0,
    );
    const totalYearlyNgn = enriched.reduce(
      (sum, item) => sum + item.yearlyNgn,
      0,
    );

    const unpaidItems = enriched.filter((item) => item.status !== "Paid");
    const totalOutstandingNgn = unpaidItems.reduce(
      (sum, item) => sum + (item.expense.amountNgn || 0),
      0,
    );

    const paidCount = enriched.filter((item) => item.status === "Paid").length;
    const overdueCount = enriched.filter(
      (item) => item.status === "Overdue",
    ).length;
    const pendingCount = enriched.filter(
      (item) => item.status === "To Be Paid" || item.status === "Due",
    ).length;

    const sortedUnpaid = [...unpaidItems].sort(
      (a, b) => a.daysDiff - b.daysDiff,
    );
    const nextUpcoming = sortedUnpaid[0] || null;

    const alertItems = enriched.filter(
      (item) =>
        item.status === "Overdue" ||
        item.status === "Due" ||
        (item.status === "To Be Paid" &&
          item.daysDiff <= (item.expense.reminderDays ?? 7)),
    );

    return {
      enriched,
      totalMonthlyNgn,
      totalYearlyNgn,
      totalOutstandingNgn,
      paidCount,
      pendingCount,
      overdueCount,
      nextUpcoming,
      alertItems,
    };
  }, [expenses]);

  if (!hydrated) {
    return (
      <section className="p-6 rounded-3xl bg-neutral-950 border border-white/15 space-y-4">
        <div className="h-5 w-48 rounded bg-neutral-900 animate-pulse" />
        <div className="h-24 w-full rounded-2xl bg-neutral-900/60 animate-pulse" />
      </section>
    );
  }

  return (
    <section className="p-6 rounded-3xl bg-neutral-950 border border-white/15 space-y-6">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
            <FiRepeat className="text-red-500 size-5" /> Recurring Expenses
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Track operational subscriptions, hosting, infrastructure and other
            expenses that require regular payments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Editable USD -> NGN Exchange Rate */}
          <form
            onSubmit={handleApplyExchangeRate}
            className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-full px-3.5 py-1.5"
          >
            <span className="text-[11px] font-mono text-neutral-400">
              1 USD = ₦
            </span>
            <input
              type="number"
              step="any"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              aria-label="USD to NGN Exchange Rate"
              className="w-20 bg-transparent text-xs font-mono font-bold text-white outline-none"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-full bg-neutral-800 hover:bg-neutral-700 text-[10px] font-mono font-bold uppercase text-white transition-colors cursor-pointer"
            >
              Update Rate
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setEditingExpense(null);
              setFormModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            <FiPlus size={15} />
            <span>Add Recurring Expense</span>
          </button>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {bannerNotice && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs font-mono ${
            bannerNotice.type === "success"
              ? "bg-emerald-950/50 border-emerald-800/60 text-emerald-200"
              : "bg-red-950/60 border-red-800/60 text-red-200"
          }`}
        >
          <span>{bannerNotice.message}</span>
          <button
            type="button"
            onClick={() => setBannerNotice(null)}
            className="text-[10px] uppercase underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Approaching / Due / Overdue Alert Banner */}
      {summary.alertItems.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-950/35 border border-red-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <FiAlertTriangle className="text-red-400 size-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-red-300 font-mono">
                Recurring Payment Attention ({summary.alertItems.length})
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-200">
                {summary.alertItems.map(({ expense, status, daysDiff }) => (
                  <span key={expense.id} className="font-mono">
                    <strong className="text-white">{expense.name}</strong>:{" "}
                    {status === "Overdue"
                      ? `${Math.abs(daysDiff)}d overdue (${formatDate(expense.nextDueDate)})`
                      : status === "Due"
                        ? `Due today (${formatDate(expense.nextDueDate)})`
                        : `Due in ${daysDiff}d (${formatDate(expense.nextDueDate)})`}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-black border border-white/15 flex flex-col justify-between space-y-3">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
            Recurring Monthly Cost
          </span>
          <div className="text-2xl font-black text-white font-mono">
            ₦{Math.round(summary.totalMonthlyNgn).toLocaleString()}
          </div>
          <span className="text-[11px] text-neutral-500 font-mono">
            Normalized monthly run-rate
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-black border border-white/15 flex flex-col justify-between space-y-3">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
            Projected Yearly Cost
          </span>
          <div className="text-2xl font-black text-white font-mono">
            ₦{Math.round(summary.totalYearlyNgn).toLocaleString()}
          </div>
          <span className="text-[11px] text-neutral-500 font-mono">
            Annualized across active schedules
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-black border border-white/15 flex flex-col justify-between space-y-3">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
            Total Outstanding Payments
          </span>
          <div className="text-2xl font-black text-red-400 font-mono">
            ₦{Math.round(summary.totalOutstandingNgn).toLocaleString()}
          </div>
          <span className="text-[11px] text-neutral-500 font-mono">
            {summary.pendingCount} pending · {summary.overdueCount} overdue
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-black border border-white/15 flex flex-col justify-between space-y-3">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
            Next Upcoming Payment
          </span>
          {summary.nextUpcoming ? (
            <>
              <div className="text-base font-black text-white truncate">
                {summary.nextUpcoming.expense.name} · ₦
                {summary.nextUpcoming.expense.amountNgn.toLocaleString()}
              </div>
              <span className="text-[11px] text-neutral-400 font-mono flex items-center gap-1">
                <FiClock className="size-3 text-red-400" />
                Due {formatDate(summary.nextUpcoming.expense.nextDueDate)}
              </span>
            </>
          ) : (
            <>
              <div className="text-base font-black text-emerald-400 font-mono">
                All Caught Up
              </div>
              <span className="text-[11px] text-neutral-500 font-mono">
                No pending recurring dues
              </span>
            </>
          )}
        </div>
      </div>

      {/* Status Breakdown Strip */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
        <span className="px-3 py-1.5 rounded-full bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 flex items-center gap-1.5">
          <FiCheckCircle className="size-3.5" /> Paid: {summary.paidCount}
        </span>
        <span className="px-3 py-1.5 rounded-full bg-amber-950/50 border border-amber-800/50 text-amber-300 flex items-center gap-1.5">
          <FiClock className="size-3.5" /> Pending: {summary.pendingCount}
        </span>
        <span className="px-3 py-1.5 rounded-full bg-red-950/60 border border-red-800/60 text-red-300 flex items-center gap-1.5">
          <FiAlertTriangle className="size-3.5" /> Overdue: {summary.overdueCount}
        </span>
      </div>

      {/* Recurring Expense Items */}
      {summary.enriched.length === 0 ? (
        <div className="p-8 rounded-2xl bg-black border border-neutral-800 text-center text-xs text-neutral-400 font-mono">
          No recurring expenses configured. Click &ldquo;Add Recurring Expense&rdquo; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {summary.enriched.map(({ expense, status }) => {
            const isDeleting = pendingDeleteId === expense.id;
            return (
              <div
                key={expense.id}
                className="p-5 rounded-3xl bg-black border border-neutral-800 hover:border-neutral-700 transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black text-white">
                        {expense.name}
                      </h3>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {expense.description || "Recurring operational expense"}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border shrink-0 ${statusBadgeStyles[status]}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="pt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="font-mono">
                      <span className="text-lg font-black text-white">
                        ₦{expense.amountNgn.toLocaleString()}
                      </span>
                      {expense.currency === "USD" && (
                        <span className="text-xs text-neutral-400 ml-1.5">
                          (${expense.amount} USD @ ₦{expense.exchangeRate})
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-neutral-400 bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-800">
                      {expense.frequency} · {expense.category}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-neutral-400 flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span>Next Due: {formatDate(expense.nextDueDate)}</span>
                    <span>
                      Reminder: {expense.reminderDays}d · History:{" "}
                      {expense.paymentHistory?.length || 0}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={status === "Paid"}
                    onClick={() => setPayingExpense(expense)}
                    className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-bold text-[11px] uppercase tracking-wider transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    {status === "Paid" ? "Cycle Paid" : "Mark as Paid"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExpense(expense);
                        setFormModalOpen(true);
                      }}
                      title="Edit"
                      className="p-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <FiEdit2 className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setHistoryExpense(expense)}
                      title="View Payment History"
                      className="p-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <FiList className="size-3.5" />
                    </button>

                    {!isDeleting ? (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(expense.id)}
                        title="Delete"
                        className="p-2 rounded-full bg-neutral-900 hover:bg-red-950 text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <FiTrash2 className="size-3.5" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(expense.id)}
                          className="px-2.5 py-1 rounded-full bg-red-600 hover:bg-red-500 text-white font-mono text-[10px] font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="px-2.5 py-1 rounded-full bg-neutral-800 text-neutral-300 font-mono text-[10px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <MarkAsPaidModal
        isOpen={Boolean(payingExpense)}
        expense={payingExpense}
        onClose={() => setPayingExpense(null)}
        onConfirmPaid={handleConfirmMarkAsPaid}
      />

      <RecurringExpenseFormModal
        isOpen={formModalOpen}
        editingExpense={editingExpense}
        globalExchangeRate={exchangeRate}
        onClose={() => {
          setFormModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveRecurringForm}
      />

      <PaymentHistoryModal
        isOpen={Boolean(historyExpense)}
        expense={historyExpense}
        onClose={() => setHistoryExpense(null)}
      />
    </section>
  );
}
