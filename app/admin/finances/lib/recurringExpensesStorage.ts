"use client";

export const RECURRING_EXPENSES_STORAGE_KEY = "stackgate_recurring_expenses_v1";
export const DEFAULT_USD_TO_NGN_RATE = 1382;
export const DEFAULT_REMINDER_DAYS = 7;

export type RecurringCurrency = "NGN" | "USD";
export type RecurringFrequency = "Monthly" | "Quarterly" | "Yearly";
export type RecurringExpenseStatus = "Paid" | "To Be Paid" | "Due" | "Overdue";

export interface RecurringPaymentHistoryItem {
  id: string;
  paymentDate: string; // YYYY-MM-DD
  amountPaidNgn: number;
  originalAmount: number;
  currency: RecurringCurrency;
  exchangeRate: number;
  expenseTitle: string;
  narration: string;
  billingPeriod: string;
  nextDueDateAfterPayment: string;
  financeRecordId?: string;
  recordedAt: string;
}

export interface RecurringExpenseConfig {
  id: string;
  name: string;
  description: string;
  amount: number; // In `currency`
  currency: RecurringCurrency;
  exchangeRate: number; // NGN per USD
  amountNgn: number; // Converted NGN equivalent
  frequency: RecurringFrequency;
  category: string;
  lastBillingDate: string; // YYYY-MM-DD
  nextDueDate: string; // YYYY-MM-DD
  reminderDays: number;
  lastPaidCycleKey?: string; // Tracks the due-date cycle that was paid
  paymentHistory: RecurringPaymentHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface RecurringExpensesStoreData {
  version: number;
  exchangeRate: number;
  expenses: RecurringExpenseConfig[];
}

// ============================================================================
// DATA AT THE TOP
// ============================================================================

export const EXPENSE_CATEGORIES = [
  { label: "Operations", value: "Operations" },
  { label: "Hosting & Infrastructure", value: "Hosting" },
  { label: "Marketing & Ads", value: "Marketing" },
  { label: "Software & Tools", value: "Software" },
  { label: "Other", value: "Other" },
];

export const FREQUENCY_OPTIONS: { label: string; value: RecurringFrequency }[] = [
  { label: "Monthly", value: "Monthly" },
  { label: "Quarterly", value: "Quarterly" },
  { label: "Yearly", value: "Yearly" },
];

export const CURRENCY_OPTIONS: { label: string; value: RecurringCurrency }[] = [
  { label: "USD ($)", value: "USD" },
  { label: "NGN (₦)", value: "NGN" },
];

export function createDefaultRecurringExpenses(
  rate: number = DEFAULT_USD_TO_NGN_RATE,
): RecurringExpenseConfig[] {
  const nowIso = new Date().toISOString();

  return [
    {
      id: "seed-domain-renewal",
      name: "Domain Renewal",
      description: "Annual domain renewal (1-year billing cycle, Dec 2).",
      amount: 20,
      currency: "USD",
      exchangeRate: rate,
      amountNgn: convertToNgn(20, "USD", rate),
      frequency: "Yearly",
      category: "Hosting",
      lastBillingDate: "2026-12-02",
      nextDueDate: "2026-12-02",
      reminderDays: DEFAULT_REMINDER_DAYS,
      paymentHistory: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "seed-vps-1",
      name: "VPS 1",
      description: "Monthly cloud VPS instance 1 (5th of each month).",
      amount: 3,
      currency: "USD",
      exchangeRate: rate,
      amountNgn: convertToNgn(3, "USD", rate),
      frequency: "Monthly",
      category: "Hosting",
      lastBillingDate: "2026-11-05",
      nextDueDate: "2026-12-05",
      reminderDays: DEFAULT_REMINDER_DAYS,
      paymentHistory: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "seed-vps-2",
      name: "VPS 2",
      description: "Monthly cloud VPS instance 2 (7th of each month).",
      amount: 3,
      currency: "USD",
      exchangeRate: rate,
      amountNgn: convertToNgn(3, "USD", rate),
      frequency: "Monthly",
      category: "Hosting",
      lastBillingDate: "2026-11-07",
      nextDueDate: "2026-12-07",
      reminderDays: DEFAULT_REMINDER_DAYS,
      paymentHistory: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "seed-email-service",
      name: "Email Service",
      description: "Monthly transactional & workspace email service (31st of month).",
      amount: 2000,
      currency: "NGN",
      exchangeRate: rate,
      amountNgn: convertToNgn(2000, "NGN", rate),
      frequency: "Monthly",
      category: "Software",
      lastBillingDate: "2026-10-31",
      nextDueDate: "2026-12-31",
      reminderDays: DEFAULT_REMINDER_DAYS,
      paymentHistory: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

// ============================================================================
// LOGIC AT THE BOTTOM
// ============================================================================

export function convertToNgn(
  amount: number,
  currency: RecurringCurrency,
  exchangeRate: number,
): number {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const safeRate = Number.isFinite(exchangeRate) && exchangeRate > 0 ? exchangeRate : DEFAULT_USD_TO_NGN_RATE;
  if (currency === "NGN") {
    return Math.round(safeAmount);
  }
  return Math.round(safeAmount * safeRate);
}

export function getTodayLocalIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  const parts = dateStr.split("-").map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
  }
  const parsed = new Date(dateStr);
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 0, 0, 0, 0);
}

export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDayDifferenceFromToday(dueDateStr: string): number {
  const today = parseLocalDate(getTodayLocalIsoDate());
  const due = parseLocalDate(dueDateStr);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((due.getTime() - today.getTime()) / msPerDay);
}

export function getCycleKey(expense: RecurringExpenseConfig): string {
  return `${expense.frequency}:${expense.nextDueDate}`;
}

export function isCurrentCyclePaid(expense: RecurringExpenseConfig): boolean {
  const cycleKey = getCycleKey(expense);
  if (expense.lastPaidCycleKey && expense.lastPaidCycleKey === cycleKey) {
    return true;
  }
  return expense.paymentHistory.some(
    (item) => item.nextDueDateAfterPayment !== expense.nextDueDate && item.billingPeriod.includes(expense.nextDueDate),
  );
}

export function calculateRecurringStatus(
  expense: RecurringExpenseConfig,
): RecurringExpenseStatus {
  if (isCurrentCyclePaid(expense)) {
    return "Paid";
  }
  const diffDays = getDayDifferenceFromToday(expense.nextDueDate);
  if (diffDays < 0) {
    return "Overdue";
  }
  if (diffDays === 0) {
    return "Due";
  }
  const reminderWindow = Number.isFinite(expense.reminderDays)
    ? Math.max(0, expense.reminderDays)
    : DEFAULT_REMINDER_DAYS;
  if (diffDays <= reminderWindow) {
    return "To Be Paid";
  }
  return "To Be Paid";
}

export function calculateNextDueDate(
  currentDueDateStr: string,
  frequency: RecurringFrequency,
): string {
  const base = parseLocalDate(currentDueDateStr);
  const targetMonthOffset =
    frequency === "Yearly" ? 12 : frequency === "Quarterly" ? 3 : 1;
  const desiredDay = base.getDate();

  const next = new Date(
    base.getFullYear(),
    base.getMonth() + targetMonthOffset,
    1,
    0,
    0,
    0,
    0,
  );
  // Clamp to last day of target month if original day exceeds target month length (e.g. Jan 31 -> Feb 28/29)
  const daysInTargetMonth = new Date(
    next.getFullYear(),
    next.getMonth() + 1,
    0,
  ).getDate();
  next.setDate(Math.min(desiredDay, daysInTargetMonth));

  return formatLocalIsoDate(next);
}

export function buildBillingPeriodLabel(
  nextDueDateStr: string,
  frequency: RecurringFrequency,
): string {
  const nextDue = calculateNextDueDate(nextDueDateStr, frequency);
  if (frequency === "Yearly") {
    return `${nextDueDateStr} to ${nextDue} (Annual Cycle)`;
  }
  if (frequency === "Quarterly") {
    return `${nextDueDateStr} to ${nextDue} (Quarterly Cycle)`;
  }
  return `${nextDueDateStr} to ${nextDue} (Monthly Cycle)`;
}

/**
 * Monthly normalized cost:
 * - Monthly: full amountNgn
 * - Quarterly: amountNgn / 3
 * - Yearly: amountNgn / 12 (supports yearly plans priced with a 1-month discount over 11 paid months)
 */
export function getMonthlyNormalizedNgn(expense: RecurringExpenseConfig): number {
  const ngn = expense.amountNgn || convertToNgn(expense.amount, expense.currency, expense.exchangeRate);
  if (expense.frequency === "Yearly") {
    return ngn / 12;
  }
  if (expense.frequency === "Quarterly") {
    return ngn / 3;
  }
  return ngn;
}

/**
 * Yearly projected cost:
 * - Monthly: amountNgn * 12
 * - Quarterly: amountNgn * 4
 * - Yearly: full amountNgn
 */
export function getYearlyProjectedNgn(expense: RecurringExpenseConfig): number {
  const ngn = expense.amountNgn || convertToNgn(expense.amount, expense.currency, expense.exchangeRate);
  if (expense.frequency === "Yearly") {
    return ngn;
  }
  if (expense.frequency === "Quarterly") {
    return ngn * 4;
  }
  return ngn * 12;
}

export function loadRecurringExpensesStore(): RecurringExpensesStoreData {
  if (typeof window === "undefined") {
    return {
      version: 1,
      exchangeRate: DEFAULT_USD_TO_NGN_RATE,
      expenses: createDefaultRecurringExpenses(DEFAULT_USD_TO_NGN_RATE),
    };
  }

  try {
    const raw = window.localStorage.getItem(RECURRING_EXPENSES_STORAGE_KEY);
    if (!raw) {
      const initial: RecurringExpensesStoreData = {
        version: 1,
        exchangeRate: DEFAULT_USD_TO_NGN_RATE,
        expenses: createDefaultRecurringExpenses(DEFAULT_USD_TO_NGN_RATE),
      };
      window.localStorage.setItem(
        RECURRING_EXPENSES_STORAGE_KEY,
        JSON.stringify(initial),
      );
      return initial;
    }

    const parsed = JSON.parse(raw);
    const rate =
      typeof parsed?.exchangeRate === "number" && parsed.exchangeRate > 0
        ? parsed.exchangeRate
        : DEFAULT_USD_TO_NGN_RATE;

    const list: RecurringExpenseConfig[] = Array.isArray(parsed?.expenses)
      ? parsed.expenses.map((item: Partial<RecurringExpenseConfig>, idx: number) => {
          const currency: RecurringCurrency =
            item.currency === "USD" || item.currency === "NGN" ? item.currency : "NGN";
          const frequency: RecurringFrequency =
            item.frequency === "Yearly" ||
            item.frequency === "Quarterly" ||
            item.frequency === "Monthly"
              ? item.frequency
              : "Monthly";
          const amount = typeof item.amount === "number" && Number.isFinite(item.amount) ? item.amount : 0;
          const itemRate =
            typeof item.exchangeRate === "number" && item.exchangeRate > 0
              ? item.exchangeRate
              : rate;
          const amountNgn =
            typeof item.amountNgn === "number" && Number.isFinite(item.amountNgn)
              ? item.amountNgn
              : convertToNgn(amount, currency, itemRate);

          return {
            id: typeof item.id === "string" && item.id ? item.id : `rec-${idx}-${Date.now()}`,
            name: typeof item.name === "string" ? item.name : "Untitled Recurring Expense",
            description: typeof item.description === "string" ? item.description : "",
            amount,
            currency,
            exchangeRate: itemRate,
            amountNgn,
            frequency,
            category: typeof item.category === "string" && item.category ? item.category : "Operations",
            lastBillingDate:
              typeof item.lastBillingDate === "string" && item.lastBillingDate
                ? item.lastBillingDate
                : getTodayLocalIsoDate(),
            nextDueDate:
              typeof item.nextDueDate === "string" && item.nextDueDate
                ? item.nextDueDate
                : getTodayLocalIsoDate(),
            reminderDays:
              typeof item.reminderDays === "number" && Number.isFinite(item.reminderDays)
                ? item.reminderDays
                : DEFAULT_REMINDER_DAYS,
            lastPaidCycleKey:
              typeof item.lastPaidCycleKey === "string" ? item.lastPaidCycleKey : undefined,
            paymentHistory: Array.isArray(item.paymentHistory) ? item.paymentHistory : [],
            createdAt:
              typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
            updatedAt:
              typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
          };
        })
      : [];

    return {
      version: 1,
      exchangeRate: rate,
      expenses: list,
    };
  } catch (err) {
    console.error("Failed to parse recurring expenses from localStorage:", err);
    return {
      version: 1,
      exchangeRate: DEFAULT_USD_TO_NGN_RATE,
      expenses: createDefaultRecurringExpenses(DEFAULT_USD_TO_NGN_RATE),
    };
  }
}

export function saveRecurringExpensesStore(data: RecurringExpensesStoreData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      RECURRING_EXPENSES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        exchangeRate: data.exchangeRate,
        expenses: data.expenses,
      }),
    );
  } catch (err) {
    console.error("Failed to save recurring expenses to localStorage:", err);
  }
}
