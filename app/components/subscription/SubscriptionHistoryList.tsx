"use client";

import React, { useState } from "react";
import { ArrowUpRight, Clock, Receipt, ChevronDown, Copy, Check } from "lucide-react";
import type { SubscriptionHistoryItem } from "@/lib/subscriptions/history";

interface SubscriptionHistoryListProps {
  items: SubscriptionHistoryItem[];
  title?: string;
  emptyMessage?: string;
  maxItems?: number;
}

function formatAmount(amount: number, isComplimentary?: boolean): string {
  if (isComplimentary || amount === 0) {
    return isComplimentary ? "Complimentary" : "₦0.00";
  }
  return `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatRecordTimestamp(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const datePart = d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
}

function getStatusBadgeClasses(status: SubscriptionHistoryItem["status"]): string {
  switch (status) {
    case "paid":
    case "active":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/25";
    case "complimentary":
      return "bg-purple-500/15 text-purple-300 border-purple-500/25";
    case "pending":
      return "bg-amber-500/15 text-amber-400 border-amber-500/25";
    case "failed":
    case "cancelled":
      return "bg-red-500/15 text-red-400 border-red-500/25";
    default:
      return "bg-neutral-800 text-neutral-400 border-neutral-700";
  }
}

export function SubscriptionHistoryList({
  items,
  title = "Subscription History",
  emptyMessage = "No subscription records found yet.",
  maxItems = 20,
}: SubscriptionHistoryListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleItems = items.slice(0, maxItems);
  const countLabel =
    items.length > maxItems
      ? `Last ${maxItems} records`
      : `${items.length} ${items.length === 1 ? "record" : "records"}`;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-3">
      {/* Header matching attached UI */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
          {title}
        </h3>
        <span className="text-xs text-neutral-400 font-medium">
          {countLabel}
        </span>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl bg-neutral-950 border border-neutral-800/80 p-6 text-center">
          <p className="text-xs text-neutral-400">{emptyMessage}</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleItems.map((item) => {
            const isExpanded = expandedId === item.id;
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-neutral-950 border border-neutral-800/90 hover:border-neutral-700/90 transition-colors p-3.5 sm:p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Left: Icon + Plan Pill + Timestamp + Label */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-full bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                      <ArrowUpRight className="size-4" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-neutral-800 text-white text-[10px] font-bold uppercase tracking-wider border border-neutral-700/70">
                        {item.planLabel} • {item.billingCycle}
                      </span>

                      <div className="flex items-center gap-1 text-[11px] text-neutral-400">
                        <Clock className="size-3 shrink-0 text-neutral-500" />
                        <span className="truncate">
                          {formatRecordTimestamp(item.date)}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold text-neutral-100 truncate">
                        {item.planLabel} Plan — {item.channel}
                      </p>
                    </div>
                  </div>

                  {/* Right: Amount + Status Badge + ID Dropdown Pill */}
                  <div className="flex flex-col items-end shrink-0 space-y-1.5">
                    <span className="text-sm sm:text-base font-bold text-white tabular-nums">
                      {formatAmount(item.amount, item.isComplimentary)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${getStatusBadgeClasses(
                          item.status,
                        )}`}
                      >
                        {item.statusLabel}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item.id)
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700/80 text-neutral-300 text-[10px] font-semibold transition-colors cursor-pointer"
                        aria-expanded={isExpanded}
                      >
                        <Receipt className="size-3 text-neutral-400" />
                        <span>ID</span>
                        <ChevronDown
                          className={`size-3 text-neutral-400 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Reference / ID Drawer */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="min-w-0">
                      <span className="text-neutral-500 block text-[10px] uppercase tracking-wider">
                        Transaction / Subscription Reference
                      </span>
                      <span className="font-mono text-neutral-200 break-all">
                        {item.reference}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.reference)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 text-[10px] font-semibold cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="size-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          <span>Copy ID</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
