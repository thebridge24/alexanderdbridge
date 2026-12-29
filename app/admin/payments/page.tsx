/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect } from "react";
import {
  FiSearch,
  FiDollarSign,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiCalendar,
  FiChevronDown,
  FiCreditCard,
  FiRefreshCw,
} from "react-icons/fi";
import { DataTable, Column } from "../components/DataTable";
import { formatDate } from "@/lib/format-date";
import { PeriodPicker } from "@/app/components/dates/PeriodPicker";
import { isInPeriod, type Period } from "@/lib/dates/period";
import { Dropdown } from "@/app/components/ui/Dropdown";
import SendReminderModal from "../components/SendReminderModal"; // <--- Imported reminder modal
import { Send } from "lucide-react";

export interface PaymentTransactionRecord {
  id: string;
  user_id?: string;
  user_email: string;
  plan_type: string;
  billing_cycle: "monthly" | "yearly";
  amount: number;
  paystack_reference: string;
  paystack_channel?: string;
  status: "success" | "pending" | "cancelled" | "failed";
  paid_at?: string;
  created_at: string;
  updated_at?: string;
  userName?: string;
  avatarUrl?: string;
  tier?: string;
}

type StatusFilterOption = "all" | "success" | "pending" | "failed" | "cancelled";

export default function PaymentsAdminPage() {
  const [transactions, setTransactions] = useState<PaymentTransactionRecord[]>([]);
  const [stats, setStats] = useState({
    activeSubscribers: 0,
    pendingReviews: 0,
    successfulPayments: 0,
    cancelledPayments: 0,
    failedPayments: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Filters state
  const [period, setPeriod] = useState<Period>({ kind: "all" });
  const [statusFilter, setStatusFilter] = useState<StatusFilterOption>("all");

  // Reminder Modal State
  const [selectedTxForReminder, setSelectedTxForReminder] = useState<PaymentTransactionRecord | null>(null);

  const fetchTransactionsData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/payments");
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) return;

      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load payment transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactionsData();
  }, []);

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.paystack_reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.plan_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.paystack_channel?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDate = isInPeriod(tx.paid_at || tx.created_at, period);
    const matchesStatus = statusFilter === "all" || tx.status === statusFilter;

    return matchesSearch && matchesDate && matchesStatus;
  });

  const filteredSuccessful = filteredTransactions.filter((tx) => tx.status === "success");
  const filteredRevenue = filteredSuccessful.reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);
  const filteredFailed = filteredTransactions.filter((tx) => tx.status === "failed").length;
  const filteredPending = filteredTransactions.filter((tx) => tx.status === "pending").length;

  const getStatusFilterLabel = () => {
    switch (statusFilter) {
      case "success": return "Successful";
      case "pending": return "Pending";
      case "failed": return "Failed";
      case "cancelled": return "Cancelled";
      default: return "All Statuses";
    }
  };

  const columns: Column<PaymentTransactionRecord>[] = [
    {
      header: "Reference & Channel",
      className: "min-w-[200px] whitespace-nowrap",
      cell: (row) => (
        <div>
          <span className="font-bold font-mono text-white block">
            {row.paystack_reference || "N/A"}
          </span>
          <span className="text-[10px] font-mono text-neutral-400 uppercase">
            Channel: {row.paystack_channel || "Paystack"}
          </span>
        </div>
      ),
    },
    {
      header: "Payer Email",
      accessorKey: "user_email",
      className: "text-neutral-300 font-mono text-xs",
    },
    {
      header: "Plan & Cycle",
      cell: (row) => (
        <div>
          <span className="font-bold text-white capitalize block">{row.plan_type}</span>
          <span className="text-[10px] font-mono text-neutral-400 capitalize">
            {row.billing_cycle}
          </span>
        </div>
      ),
    },
    {
      header: "Amount",
      cell: (row) => (
        <span className="font-mono font-bold text-white">
          ₦{(Number(row.amount) || 0).toLocaleString()}
        </span>
      ),
    },
    {
      header: "Transaction Date",
      cell: (row) => (
        <span className="font-mono text-neutral-300 flex items-center gap-1">
          <FiCalendar size={12} className="text-neutral-500" />{" "}
          {formatDate(row.paid_at || row.created_at)}
        </span>
      ),
    },
    {
      header: "Status & Action",
      cell: (row) => {
        const statusStyles: Record<string, string> = {
          success: "bg-emerald-950/80 text-emerald-400 border-emerald-800/50",
          pending: "bg-amber-950/80 text-amber-400 border-amber-800/50",
          failed: "bg-red-950/80 text-red-400 border-red-800/50",
          cancelled: "bg-neutral-900 text-neutral-400 border-neutral-800",
        };
        return (
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border capitalize ${
                statusStyles[row.status] || "bg-neutral-900 text-neutral-400"
              }`}
            >
              {row.status}
            </span>
            {row.status !== "success" && (
              <span className="text-[10px] font-mono text-white/70 underline hover:text-white">
                <Send className="size-4" />
              </span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-8 pb-16 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <FiCreditCard className="text-primary size-6" /> Payment Transactions
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Monitor incoming Paystack payments, verify audit logs, and send reminders for pending/failed contributions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker value={period} onChange={setPeriod} />

          {/* Status Filter Dropdown */}
          <Dropdown
            trigger={
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <span>Status: {getStatusFilterLabel()}</span>
                <FiChevronDown className="size-3.5 text-neutral-400 ml-1" />
              </button>
            }
          >
            <div className="p-2 space-y-1 w-44">
              <button
                onClick={() => setStatusFilter("all")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === "all" ? "bg-red-600 text-white" : "text-neutral-300 hover:bg-neutral-900"
                }`}
              >
                All Statuses
              </button>
              <button
                onClick={() => setStatusFilter("success")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === "success" ? "bg-red-600 text-white" : "text-neutral-300 hover:bg-neutral-900"
                }`}
              >
                Successful
              </button>
              <button
                onClick={() => setStatusFilter("pending")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === "pending" ? "bg-red-600 text-white" : "text-neutral-300 hover:bg-neutral-900"
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setStatusFilter("failed")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === "failed" ? "bg-red-600 text-white" : "text-neutral-300 hover:bg-neutral-900"
                }`}
              >
                Failed
              </button>
              <button
                onClick={() => setStatusFilter("cancelled")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === "cancelled" ? "bg-red-600 text-white" : "text-neutral-300 hover:bg-neutral-900"
                }`}
              >
                Cancelled
              </button>
            </div>
          </Dropdown>

          <button
            onClick={fetchTransactionsData}
            title="Refresh Transactions"
            className="p-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-all cursor-pointer"
          >
            <FiRefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-6 rounded-3xl bg-neutral-950 border border-white/15 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Total Revenue</span>
            <div className="p-2.5 rounded-2xl bg-emerald-950/30 text-emerald-400 border border-emerald-800/40"><FiDollarSign size={18} /></div>
          </div>
          <div>
            <div className="text-2xl font-black text-white font-mono">₦{filteredRevenue.toLocaleString()}</div>
            <p className="text-[11px] text-neutral-500 mt-1">From {filteredSuccessful.length} successful payments</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-neutral-950 border border-white/15 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Successful</span>
            <div className="p-2.5 rounded-2xl bg-emerald-950/30 text-emerald-400 border border-emerald-800/40"><FiCheckCircle size={18} /></div>
          </div>
          <div>
            <div className="text-2xl font-black text-white font-mono">{filteredSuccessful.length}</div>
            <p className="text-[11px] text-neutral-500 mt-1">Verified paid transactions</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-neutral-950 border border-white/15 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Pending</span>
            <div className="p-2.5 rounded-2xl bg-amber-950/30 text-amber-400 border border-amber-800/40"><FiClock size={18} /></div>
          </div>
          <div>
            <div className="text-2xl font-black text-white font-mono">{filteredPending}</div>
            <p className="text-[11px] text-neutral-500 mt-1">Click any row to send reminder</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-neutral-950 border border-white/15 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Failed / Cancelled</span>
            <div className="p-2.5 rounded-2xl bg-red-950/30 text-red-400 border border-red-800/40"><FiXCircle size={18} /></div>
          </div>
          <div>
            <div className="text-2xl font-black text-white font-mono">{filteredFailed}</div>
            <p className="text-[11px] text-neutral-500 mt-1">Click row to follow up</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 size-4" />
          <input
            type="text"
            placeholder="Search by email, reference, plan, or channel..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-primary transition-colors"
          />
        </div>
        <div className="text-xs font-mono text-neutral-400">
          <span className="text-white font-bold">{filteredTransactions.length}</span> transactions shown
        </div>
      </div>

      {/* Transactions Data Table with click to open reminder */}
      <div
        onClick={(e) => {
          const target = (e.target as HTMLElement).closest("tr");
          if (target && (target as HTMLElement).dataset.txId) {
            const tx = transactions.find((t) => t.id === (target as HTMLElement).dataset.txId);
            if (tx) setSelectedTxForReminder(tx);
          }
        }}
      >
        <DataTable<PaymentTransactionRecord>
          columns={columns.map((col) => ({
            ...col,
            cell: (row: PaymentTransactionRecord, idx: number) => (
              <div 
                onClick={() => setSelectedTxForReminder(row)}
                className="cursor-pointer"
              >
                {col.cell
                  ? col.cell(row, idx)
                  : col.accessorKey
                  ? String(row[col.accessorKey] ?? "")
                  : null}
              </div>
            ),
          }))}
          data={filteredTransactions}
          isLoading={loading}
          emptyMessage="No payment transactions found."
        />
      </div>

      {/* Send Reminder Modal Component */}
      <SendReminderModal
        isOpen={Boolean(selectedTxForReminder)}
        onClose={() => setSelectedTxForReminder(null)}
        transaction={selectedTxForReminder}
      />
    </div>
  );
}