"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Crown, Sparkles } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import Preloader from "@/app/components/ui/Preloader";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";
import { SubscriptionHistoryList } from "@/app/components/subscription/SubscriptionHistoryList";
import { SupportModalDrawer } from "@/app/components/support/SupportModalDrawer";
import type {
  SubscriptionHistoryItem,
  UserSubscriptionSummary,
} from "@/lib/subscriptions/history";

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function SubscriptionAndBillsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<UserSubscriptionSummary | null>(null);
  const [history, setHistory] = useState<SubscriptionHistoryItem[]>([]);
  const [userName, setUserName] = useState<string>("Friend");
  const [userEmail, setUserEmail] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const loadSubscriptionHistory = useCallback(async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase client unavailable");

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const session = sessionData.session;
      if (!session?.user || !session.access_token) {
        router.push("/auth");
        return;
      }

      setUserName(
        session.user.user_metadata?.full_name ||
          session.user.user_metadata?.name ||
          session.user.email ||
          "Friend",
      );
      setUserEmail(session.user.email || "");

      const res = await fetch("/api/users/me/subscription-history", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load subscription history");

      setError(null);
      setSummary(data.summary || null);
      setHistory(data.history || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load subscription history");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!active) return;
      await loadSubscriptionHistory();
    }
    void init();
    return () => {
      active = false;
    };
  }, [loadSubscriptionHistory]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Preloader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-32">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/devotional/profile-settings")}
              className="p-2.5 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Back to settings"
            >
              <ArrowLeft className="size-4" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-white">
                Subscription & Bills
              </h1>
              <p className="text-xs text-neutral-400">
                Your membership timeline and payment records
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-950/30 border border-red-800/40 p-4 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Current Membership Summary Card */}
        <div className="rounded-3xl bg-neutral-950 border border-neutral-800/90 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">
                Current Membership
              </span>
              <div className="flex items-center gap-2">
                <Crown className="size-5 text-amber-400 shrink-0" />
                <h2 className="text-lg sm:text-xl font-black text-white">
                  {summary ? `${summary.planLabel} Plan` : "No Active Plan"}
                </h2>
                {summary?.tier && (
                  <VerifiedBadge
                    tier={summary.tier}
                    name={userName}
                    email={userEmail}
                    size="sm"
                  />
                )}
              </div>
              {summary && (
                <p className="text-xs text-neutral-400 capitalize">
                  {summary.isComplimentary
                    ? "Complimentary Membership"
                    : `₦${summary.amount.toLocaleString()} / ${
                        summary.billingCycle === "yearly" ? "year" : "month"
                      }`}
                </p>
              )}
            </div>

            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border ${
                summary?.isSubscribed
                  ? summary.isComplimentary
                    ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                    : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                  : summary
                    ? "bg-neutral-900 text-neutral-400 border-neutral-700"
                    : "bg-neutral-900 text-neutral-400 border-neutral-800"
              }`}
            >
              {summary?.isSubscribed
                ? summary.isComplimentary
                  ? "Complimentary"
                  : "Active"
                : summary?.status || "Free Reader"}
            </span>
          </div>

          {summary && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-900">
              <div className="p-3.5 rounded-2xl bg-neutral-900/60 border border-neutral-800/80">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">
                  {summary.isSubscribed ? "Subscribed Range" : "First Subscribed"}
                </span>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white mt-1">
                  <Calendar className="size-3.5 text-neutral-400 shrink-0" />
                  <span>
                    {formatShortDate(summary.firstSubscribedAt)}
                    {summary.isSubscribed ? " — Present" : ""}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-neutral-900/60 border border-neutral-800/80">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">
                  {summary.isSubscribed ? "Current Period Ends" : "Last Expired"}
                </span>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white mt-1">
                  <Calendar className="size-3.5 text-neutral-400 shrink-0" />
                  <span>{formatShortDate(summary.expiresAt)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setIsSupportOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-black hover:bg-neutral-200 font-bold text-xs transition-colors cursor-pointer"
            >
              <Sparkles className="size-3.5" />
              <span>
                {summary?.isSubscribed ? "Upgrade or Renew Plan" : "Choose a Support Plan"}
              </span>
            </button>
          </div>
        </div>

        {/* Subscription History List (matching attached UI) */}
        <SubscriptionHistoryList
          items={history}
          title="Subscription History"
          emptyMessage="You have no subscription or payment records yet."
        />
      </div>

      <SupportModalDrawer
        isOpen={isSupportOpen}
        onClose={() => {
          setIsSupportOpen(false);
          loadSubscriptionHistory();
        }}
        userName={userName}
      />
    </div>
  );
}
