/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaUserCheck,
  FaCalendarAlt,
  FaSearch,
  FaChevronDown,
  FaPaperPlane,
  FaTimes,
  FaTrophy,
} from "react-icons/fa";
import { FaFire } from "react-icons/fa6";
import { Users } from "lucide-react";

import { DataTable, Column } from "../components/DataTable";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";
import { getUserVerificationTier } from "@/lib/utils/verification";
import SurveyBroadcasterModal from "@/app/components/SurveyBroadcasterModal";
import Preloader from "@/app/components/ui/Preloader";
import { ActivityPeakChart } from "./ActivityPeakChart";
import { MILESTONE_MEDALS } from "@/lib/types/streak";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";
import { SubscriptionHistoryList } from "@/app/components/subscription/SubscriptionHistoryList";
import type { SubscriptionHistoryItem, UserSubscriptionSummary } from "@/lib/subscriptions/history";

type TimeframeFilter = "all" | "today" | "week" | "month" | "year" | "custom";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  currentStreak: number;
  highestStreak: number;
  createdAt?: string;
  joinedAt?: string;
  lastActiveDate?: string;
  lastSignedIn?: string;
  metadata?: Record<string, any>;
}

function getUserJoinedDate(user: UserRecord): Date | null {
  const raw = user.createdAt || user.joinedAt;
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function parseLocalDateInput(dateStr: string, endOfDay = false): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return endOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999)
    : new Date(year, month - 1, day, 0, 0, 0, 0);
}

function renderStreakMedalIcon(streak: number) {
  const sortedMedals = [...MILESTONE_MEDALS].sort(
    (a, b) => b.targetDays - a.targetDays,
  );
  const earnedMedal = sortedMedals.find((m) => streak >= m.targetDays);

  const IconComponent = earnedMedal ? earnedMedal.icon : FaFire;
  const label = earnedMedal ? earnedMedal.name : "Streak";

  return (
    <span
      className="inline-flex items-center justify-center shrink-0 text-white drop-shadow-sm"
      title={`${label} (${streak} days)`}
    >
      <IconComponent className="w-3 h-3 text-white/80" />
    </span>
  );
}

export default function UserAnalyticsPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<TimeframeFilter>("month");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [isTimeframeOpen, setIsTimeframeOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [isBroadcasterOpen, setIsBroadcasterOpen] = useState(false);
  const [targetRecipient, setTargetRecipient] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [userSubSummary, setUserSubSummary] = useState<UserSubscriptionSummary | null>(null);
  const [userSubHistory, setUserSubHistory] = useState<SubscriptionHistoryItem[]>([]);
  const [userSubLoading, setUserSubLoading] = useState(false);

  useEffect(() => {
    if (!selectedUser) return;
    let cancelled = false;
    async function loadUserSub() {
      if (!selectedUser) return;
      try {
        const params = selectedUser.email
          ? `?email=${encodeURIComponent(selectedUser.email)}`
          : "";
        const res = await fetch(
          `/api/admin/users/${encodeURIComponent(selectedUser.id)}/subscriptions${params}`,
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) {
          setUserSubSummary(data.summary || null);
          setUserSubHistory(data.history || []);
        }
      } catch (err) {
        console.error("Failed to load user subscription history:", err);
      } finally {
        if (!cancelled) setUserSubLoading(false);
      }
    }
    loadUserSub();
    return () => {
      cancelled = true;
    };
  }, [selectedUser]);

  useEffect(() => {
    async function fetchAllUsers() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/users");
        if (res.ok) {
          const data = await res.json();
          setUsers(data.users || []);
        }
      } catch (err) {
        console.error("Failed to load user analytics records:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAllUsers();
  }, []);

  const timeframeFilteredUsers = useMemo(() => {
    const now = new Date();
    const startCustom = parseLocalDateInput(customStartDate, false);
    const endCustom = parseLocalDateInput(customEndDate, true);

    return users.filter((u) => {
      if (timeframe === "all") return true;

      const joinedDate = getUserJoinedDate(u);
      if (!joinedDate) return false;

      if (timeframe === "today") {
        return joinedDate.toDateString() === now.toDateString();
      }
      if (timeframe === "week") {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        return joinedDate >= startOfWeek && joinedDate <= endOfWeek;
      }
      if (timeframe === "month") {
        return (
          joinedDate.getMonth() === now.getMonth() &&
          joinedDate.getFullYear() === now.getFullYear()
        );
      }
      if (timeframe === "year") {
        return joinedDate.getFullYear() === now.getFullYear();
      }
      if (timeframe === "custom") {
        if (startCustom && joinedDate < startCustom) return false;
        if (endCustom && joinedDate > endCustom) return false;
        return true;
      }
      return true;
    });
  }, [users, timeframe, customStartDate, customEndDate]);

  // Monthly breakdown for the currently filtered users
  const monthlyBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { key: string; label: string; count: number; sortValue: number }
    >();

    timeframeFilteredUsers.forEach((u) => {
      const d = getUserJoinedDate(u);
      if (!d) return;
      const year = d.getFullYear();
      const month = d.getMonth();
      const key = `${year}-${String(month + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          label,
          count: 1,
          sortValue: year * 100 + month,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => b.sortValue - a.sortValue);
  }, [timeframeFilteredUsers]);

  const totalUsersCount = timeframeFilteredUsers.length;

  const activeUsersCount = useMemo(() => {
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    return timeframeFilteredUsers.filter((u) => {
      const activityRaw = u.lastActiveDate || u.lastSignedIn;
      if (!activityRaw) return false;
      const activityDate = new Date(activityRaw);
      return !Number.isNaN(activityDate.getTime()) && activityDate >= twoDaysAgo;
    }).length;
  }, [timeframeFilteredUsers]);

  // Filtered-period new signups count (reflects selected timeframe / custom range)
  const periodSignupsCount = useMemo(() => {
    return timeframeFilteredUsers.filter((u) => getUserJoinedDate(u) !== null)
      .length;
  }, [timeframeFilteredUsers]);

  const tableData = useMemo(() => {
    return timeframeFilteredUsers.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.email || "").toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [timeframeFilteredUsers, searchQuery]);

  const columns: Column<UserRecord>[] = [
    {
      header: "Member",
      cell: (row) => (
        <div className="flex items-center gap-3">
          {row.avatar_url ? (
            <img
              src={row.avatar_url}
              alt={row.name}
              className="size-9 rounded-full object-cover border border-neutral-800"
            />
          ) : (
            <div className="size-9 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center font-bold text-neutral-400">
              {(row.name || "U").charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="font-bold text-white flex items-center gap-2">
              {row.name || "Anonymous Believer"}
              {getUserVerificationTier({
                metadata: row.metadata,
                email: row.email,
                name: row.name,
              }) && (
                <VerifiedBadge
                  tier={
                    getUserVerificationTier({
                      metadata: row.metadata,
                      email: row.email,
                      name: row.name,
                    }) || "supporter"
                  }
                  name={row.name}
                  email={row.email}
                  size="sm"
                />
              )}
            </div>
            <div className="text-[10px] text-neutral-400 font-mono">
              {row.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: "Current Streak",
      cell: (row) => (
        <span className="font-mono text-primary font-bold">
          {row.currentStreak > 0 && (
            <span className="inline-flex items-end gap-2 text-[10px] font-medium text-neutral-300">
              {renderStreakMedalIcon(row.currentStreak)}
            </span>
          )}{" "}
          {row.currentStreak || 0} Days
        </span>
      ),
    },
    {
      header: "Highest Streak",
      cell: (row) => (
        <span className="font-mono text-neutral-300">
          {row.highestStreak || 0} Days
        </span>
      ),
    },
    {
      header: "Joined Date",
      cell: (row) => {
        const joined = getUserJoinedDate(row);
        return (
          <span className="font-mono text-neutral-400 text-[11px]">
            {joined ? joined.toLocaleDateString() : "N/A"}
          </span>
        );
      },
    },
    {
      header: "Actions",
      cell: (row) => (
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              setTargetRecipient(row.email);
              setIsBroadcasterOpen(true);
            }}
            title={`Message ${row.name}`}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors cursor-pointer"
          >
            <FaPaperPlane className="size-3 text-primary" />
          </button>
        </div>
      ),
    },
  ];

  const timeframeLabels: Record<TimeframeFilter, string> = {
    all: "All Time",
    today: "Today",
    week: "This Week",
    month: "This Month",
    year: "This Year",
    custom: "Custom Range",
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      <SurveyBroadcasterModal
        isOpen={isBroadcasterOpen}
        onClose={() => {
          setIsBroadcasterOpen(false);
          setTargetRecipient(null);
        }}
        recipientCategories={[
          {
            id: "all_users",
            label: "All Registered Users",
            count: users.length,
          },
          ...(targetRecipient
            ? [
                {
                  id: `single_${targetRecipient}`,
                  label: `Direct: ${targetRecipient}`,
                  count: 1,
                },
              ]
            : []),
        ]}
        defaultCategory={
          targetRecipient ? `single_${targetRecipient}` : "all_users"
        }
      />

      {/* Page Header & Timeframe Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute top-0 left-0 w-64 h-64 bg-red-600/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="space-y-1 relative z-10">
          <AppleTypewriterText
            text={"User Analytics & Activity"}
            className="text-lg xs:text-2xl sm:text-3xl font-black tracking-tight text-white"
            maxLength={25}
          />
          <p className="text-xs sm:text-sm text-neutral-400 font-medium">
            Track user signups, monthly growth, and member activity.
          </p>
        </div>

        <div className="relative z-10">
          <button
            onClick={() => setIsTimeframeOpen(!isTimeframeOpen)}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-neutral-900 hover:bg-neutral-800/80 border border-neutral-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            <FaCalendarAlt className="text-primary size-3.5" />
            <span>{timeframeLabels[timeframe]}</span>
            <FaChevronDown
              className={`size-3 text-neutral-400 transition-transform ${isTimeframeOpen ? "rotate-180" : ""}`}
            />
          </button>

          {isTimeframeOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl z-40 overflow-hidden divide-y divide-neutral-800">
              {(
                [
                  "all",
                  "today",
                  "week",
                  "month",
                  "year",
                  "custom",
                ] as TimeframeFilter[]
              ).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTimeframe(t);
                    setIsTimeframeOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 text-xs font-semibold transition-colors cursor-pointer ${
                    timeframe === t
                      ? "bg-red-950/40 text-white font-bold"
                      : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                  }`}
                >
                  {timeframeLabels[t]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Custom Date Range Drawer */}
      {timeframe === "custom" && (
        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-wrap items-center gap-4">
          <span className="text-xs font-bold uppercase text-neutral-400 font-mono">
            Custom Range:
          </span>
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-neutral-500 font-mono">
              From:
            </label>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-primary font-mono"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-neutral-500 font-mono">To:</label>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-primary font-mono"
            />
          </div>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl bg-neutral-950 border border-white/15 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
              Total Users
            </span>
            <div className="p-2.5 rounded-2xl bg-emerald-950/30 text-emerald-400 border border-emerald-800/40">
              <Users size={18} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-white font-mono">
              {totalUsersCount}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">
              Registered in {timeframeLabels[timeframe].toLowerCase()}
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-neutral-950 border border-white/15 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
              Active Members
            </span>
            <div className="p-2.5 rounded-2xl bg-emerald-950/30 text-emerald-400 border border-emerald-800/40">
              <FaUserCheck size={18} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-white font-mono">
              {activeUsersCount}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">
              Active in last 48h ({timeframeLabels[timeframe].toLowerCase()})
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-neutral-950 border border-white/15 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
              Users Received
            </span>
            <div className="p-2.5 rounded-2xl bg-emerald-950/30 text-emerald-400 border border-emerald-800/40">
              <FaTrophy size={18} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-white font-mono">
              {periodSignupsCount}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">
              Joined during {timeframeLabels[timeframe].toLowerCase()}
            </p>
          </div>
        </div>
      </div>

      {/* Monthly Signups Breakdown for Active Filter */}
      <div className="p-5 rounded-3xl bg-neutral-950 border border-neutral-900 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-300 font-mono">
            Users Received Per Month ({timeframeLabels[timeframe]})
          </h2>
          <span className="text-[11px] font-mono text-neutral-500">
            {monthlyBreakdown.length}{" "}
            {monthlyBreakdown.length === 1 ? "month" : "months"}
          </span>
        </div>

        {monthlyBreakdown.length === 0 ? (
          <p className="text-xs font-mono text-neutral-500 py-2">
            No monthly signup data for this selection.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {monthlyBreakdown.map((item) => (
              <div
                key={item.key}
                className="p-3.5 rounded-2xl bg-neutral-900/70 border border-neutral-800 flex flex-col justify-between"
              >
                <span className="text-[11px] font-mono text-neutral-400">
                  {item.label}
                </span>
                <span className="text-xl font-black text-white font-mono mt-1">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real Visitors Peak Activity Flow Chart */}
      <ActivityPeakChart />

      {/* User DataTable & Search Bar */}
      <div className="p-6 rounded-3xl bg-neutral-950 border border-neutral-900 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-white">Member Directory</h2>
            <p className="text-xs text-neutral-400">
              Click any user row to view complete profile details.
            </p>
          </div>

          <div className="relative sm:w-72">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 size-3.5" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-neutral-900 border border-neutral-800 text-xs text-white outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center">
            <Preloader />
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            emptyMessage="No users found matching current filters."
          />
        )}
      </div>

      {/* User Inspection Modal Drawer */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-end p-0"
            onClick={() => setSelectedUser(null)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-neutral-950 border-l border-neutral-900 p-6 overflow-y-auto space-y-6"
            >
              <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
                <h3 className="text-base font-black text-white">
                  User Profile Details
                </h3>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white cursor-pointer"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <div className="flex flex-col items-center text-center space-y-3 pt-4">
                {selectedUser.avatar_url ? (
                  <img
                    src={selectedUser.avatar_url}
                    alt=""
                    className="size-20 rounded-full object-cover border-2 border-red-600 shadow-xl"
                  />
                ) : (
                  <div className="size-20 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-2xl font-bold text-white">
                    {(selectedUser.name || "U").charAt(0)}
                  </div>
                )}
                <div>
                  <h4 className="text-lg font-bold text-white">
                    {selectedUser.name}
                  </h4>
                  <p className="text-xs text-neutral-400 font-mono">
                    {selectedUser.email}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-neutral-900">
                <div className="flex justify-between p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs">
                  <span className="text-neutral-400">Current Streak</span>
                  <span className="font-bold text-primary font-mono">
                    {selectedUser.currentStreak || 0} Days
                  </span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs">
                  <span className="text-neutral-400">Highest Streak</span>
                  <span className="font-bold text-white font-mono">
                    {selectedUser.highestStreak || 0} Days
                  </span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs">
                  <span className="text-neutral-400">Account Created</span>
                  <span className="font-bold text-neutral-300 font-mono">
                    {getUserJoinedDate(selectedUser)?.toLocaleDateString() ||
                      "N/A"}
                  </span>
                </div>
                {userSubSummary && (
                  <>
                    <div className="flex justify-between p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs">
                      <span className="text-neutral-400">Subscription Plan</span>
                      <span className="font-bold text-white font-mono">
                        {userSubSummary.planLabel} ({userSubSummary.isSubscribed ? "Active" : userSubSummary.status})
                      </span>
                    </div>
                    <div className="flex justify-between p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs">
                      <span className="text-neutral-400">
                        {userSubSummary.isSubscribed ? "Subscribed Range" : "First Subscribed"}
                      </span>
                      <span className="font-bold text-emerald-400 font-mono">
                        {(userSubSummary.firstSubscribedAt || "").slice(0, 10) || "N/A"}
                        {userSubSummary.isSubscribed ? " — Present" : ""}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="pt-4 border-t border-neutral-900">
                {userSubLoading ? (
                  <p className="text-xs text-neutral-500 font-mono py-2">
                    Loading subscription history...
                  </p>
                ) : (
                  <SubscriptionHistoryList
                    items={userSubHistory}
                    title="Subscription History"
                    emptyMessage="No subscription records for this user."
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
