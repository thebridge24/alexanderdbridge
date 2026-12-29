/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { DateField } from "@/app/components/dates/DateField";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoArrowBack } from "react-icons/io5";
import {
  FaCheck,
  FaTrash,
  FaPlus,
  FaSignOutAlt,
  FaBookOpen,
  FaChartLine,
  FaUsers,
  FaPencilAlt,
  FaBell,
} from "react-icons/fa";
import Link from "next/link";
import AnalyticsSection, {
  DevotionalAnalyticsItem,
} from "../components/AnalyticsSection"; // Adjust path if needed
import UserAnalyticsSection from "../components/UserAnalyticsSection"; // Import new user component

const CORRECT_PIN = "1961";
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Tab Navigation State
  const [adminTab, setAdminTab] = useState<"create" | "analytics" | "users">("create");

  // Devotional form state
  const [dateString, setDateString] = useState("");
  const [dayNumber, setDayNumber] = useState("");
  const [displayDate, setDisplayDate] = useState("");
  const [topic, setTopic] = useState("");
  const [text, setText] = useState("");
  const [memoryVerse, setMemoryVerse] = useState({ verse: "", reference: "" });
  const [explanation, setExplanation] = useState("");
  const [neededSteps, setNeededSteps] = useState<string[]>([""]);
  const [prayerPoints, setPrayerPoints] = useState<string[]>([""]);

  // Analytics State
  const [analyticsData, setAnalyticsData] = useState<DevotionalAnalyticsItem[]>([]);
  const [analyticsTotals, setAnalyticsTotals] = useState({ views: 0, likes: 0, comments: 0 });
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // Devotionals list state (for editing / deleting)
  const [dbDevotionals, setDbDevotionals] = useState<DevotionalAnalyticsItem[]>([]);
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [deletingDate, setDeletingDate] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Auto-generate display date when dateString changes
  useEffect(() => {
    if (dateString) {
      const parts = dateString.split("-");
      if (parts.length === 3) {
        const year = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1;
        const day = parseInt(parts[2]);
        const dateObj = new Date(year, month, day);
        if (!isNaN(dateObj.getTime())) {
          const formatted = dateObj.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          });
          setDisplayDate(formatted);
        }
      }
    }
  }, [dateString]);

  // Set default date to today
  useEffect(() => {
    const today = new Date();
    const formatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setDateString(formatted);

    if (typeof window !== "undefined") {
      const auth = window.sessionStorage.getItem("admin_auth");
      if (auth === "true") {
        setIsAuthenticated(true);
      }
    }
  }, []);

  // Pre-populate day number and date string with next sequential values
  useEffect(() => {
    async function loadLatestDevotional() {
      try {
        const res = await fetch("/api/devotionals");
        if (res.ok) {
          const data = await res.json();
          if (data.devotionals && data.devotionals.length > 0) {
            const latest = data.devotionals[data.devotionals.length - 1];
            if (latest.dayNumber) {
              setDayNumber(String(latest.dayNumber + 1));
            }
            if (latest.dateString) {
              const parts = latest.dateString.split("-");
              const nextDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]) + 1);
              if (!isNaN(nextDate.getTime())) {
                const formatted = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}-${String(nextDate.getDate()).padStart(2, "0")}`;
                setDateString(formatted);
              }
            }
          }
        }
      } catch (err) {
        console.error("Error loading latest devotional for pre-population:", err);
      }
    }

    if (isAuthenticated) {
      loadLatestDevotional();
    }
  }, [isAuthenticated]);

  // Load the full list of DB devotionals for editing / deleting
  useEffect(() => {
    async function loadDbDevotionals() {
      if (!isAuthenticated) return;
      try {
        const res = await fetch("/api/devotionals");
        if (res.ok) {
          const data = await res.json();
          const list = (data.devotionals || [])
            .filter((d: any) => d && d.dateString)
            .sort((a: any, b: any) => a.dateString.localeCompare(b.dateString));
          setDbDevotionals(list);
        }
      } catch (err) {
        console.error("Error loading devotionals list:", err);
      }
    }

    if (isAuthenticated) {
      loadDbDevotionals();
    }
  }, [isAuthenticated]);

  // Fetch Analytics data
  useEffect(() => {
    async function fetchAnalytics() {
      if (!isAuthenticated) return;
      setAnalyticsLoading(true);
      try {
        const res = await fetch("/api/admin/analytics");
        if (res.ok) {
          const data = await res.json();
          setAnalyticsData(data.analytics || []);
          setAnalyticsTotals({
            views: data.totalViews || 0,
            likes: data.totalLikes || 0,
            comments: data.totalComments || 0,
          });
        }
      } catch (err) {
        console.error("Error loading analytics:", err);
      } {
        setAnalyticsLoading(false);
      }
    }

    if (adminTab === "analytics") {
      fetchAnalytics();
    }
  }, [isAuthenticated, adminTab]);

  // Handle PIN entry validation
  useEffect(() => {
    if (pin.length === 4) {
      if (pin === CORRECT_PIN) {
        setTimeout(() => {
          setIsAuthenticated(true);
          if (typeof window !== "undefined") {
            window.sessionStorage.setItem("admin_auth", "true");
          }
          setPin("");
        }, 200);
      } else {
        setIsError(true);
        setTimeout(() => {
          setPin("");
          setIsError(false);
        }, 1000);
      }
    }
  }, [pin]);

  const handleKeyPress = (key: string) => {
    if (pin.length === 4 || isError) return;
    setPin((prev) => prev + key);
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("admin_auth");
    }
  };

  const [isSendingPush, setIsSendingPush] = useState(false);
  const [pushResult, setPushResult] = useState<{ sent: number; removed: number } | null>(null);

  const handleSendPush = async () => {
    if (isSendingPush) return;
    setIsSendingPush(true);
    setPushResult(null);
    try {
      const res = await fetch("/api/admin/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send push notifications");
      }
      setPushResult({ sent: data.sent ?? 0, removed: data.removed ?? 0 });
      setMessage({ type: "success", text: "Push broadcast sent to all subscribed devices." });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to send push." });
    } finally {
      setIsSendingPush(false);
    }
  };

  const handleAddStep = () => setNeededSteps([...neededSteps, ""]);
  const handleStepChange = (index: number, value: string) => {
    const updated = [...neededSteps];
    updated[index] = value;
    setNeededSteps(updated);
  };
  const handleRemoveStep = (index: number) => {
    if (neededSteps.length > 1) {
      setNeededSteps(neededSteps.filter((_, i) => i !== index));
    }
  };

  const handleAddPrayer = () => setPrayerPoints([...prayerPoints, ""]);
  const handlePrayerChange = (index: number, value: string) => {
    const updated = [...prayerPoints];
    updated[index] = value;
    setPrayerPoints(updated);
  };
  const handleRemovePrayer = (index: number) => {
    if (prayerPoints.length > 1) {
      setPrayerPoints(prayerPoints.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const payload = {
      dateString,
      dayNumber,
      displayDate,
      topic,
      text,
      memoryVerse,
      explanation,
      neededSteps: neededSteps.filter((s) => s.trim() !== ""),
      prayerPoints: prayerPoints.filter((p) => p.trim() !== ""),
    };

    try {
      const isEditing = Boolean(editingDate);
      const url = isEditing
        ? `/api/devotionals/${encodeURIComponent(dateString)}`
        : "/api/devotionals";
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save devotional");
      }

      setMessage({
        type: "success",
        text: isEditing
          ? "Devotional updated successfully!"
          : "Devotional saved successfully!",
      });

      // Refresh the management list
      setDbDevotionals((prev) => {
        const exists = prev.some((d) => d.dateString === dateString);
        const updated = {
          dateString,
          dayNumber: parseInt(dayNumber, 10) || 0,
          displayDate,
          topic,
          text,
          views: prev.find((d) => d.dateString === dateString)?.views ?? 0,
          likes: prev.find((d) => d.dateString === dateString)?.likes ?? 0,
          comments: prev.find((d) => d.dateString === dateString)?.comments ?? 0,
        };
        return exists
          ? prev.map((d) => (d.dateString === dateString ? updated : d))
          : [...prev, updated];
      });

      if (isEditing) {
        setEditingDate(null);
      } else {
        setTopic("");
        setText("");
        setMemoryVerse({ verse: "", reference: "" });
        setExplanation("");
        setNeededSteps([""]);
        setPrayerPoints([""]);
        if (dayNumber) {
          setDayNumber(String(parseInt(dayNumber, 10) + 1));
        }

        if (dateString) {
          const parts = dateString.split("-");
          const nextDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]) + 1);
          const formatted = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}-${String(nextDate.getDate()).padStart(2, "0")}`;
          setDateString(formatted);
        }
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "An error occurred." });
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = async (d: DevotionalAnalyticsItem) => {
    setMessage(null);
    try {
      const res = await fetch(`/api/devotionals/${encodeURIComponent(d.dateString)}`);
      const data = await res.json();
      if (!res.ok || !data.devotional) {
        throw new Error(data.error || "Failed to load devotional");
      }
      const full = data.devotional;
      setEditingDate(d.dateString);
      setDateString(d.dateString);
      setDayNumber(String(full.dayNumber));
      setDisplayDate(full.displayDate);
      setTopic(full.topic);
      setText(full.text || "");
      setMemoryVerse(full.memoryVerse || { verse: "", reference: "" });
      setExplanation(full.explanation || "");
      setNeededSteps(Array.isArray(full.neededSteps) && full.neededSteps.length ? full.neededSteps : [""]);
      setPrayerPoints(Array.isArray(full.prayerPoints) && full.prayerPoints.length ? full.prayerPoints : [""]);
      setMessage({ type: "success", text: `Editing Day ${d.dayNumber}. Update fields and publish to overwrite.` });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to load devotional for editing." });
    }
  };

  const handleCancelEdit = () => {
    setEditingDate(null);
    setMessage(null);
  };

  const handleDeleteClick = (d: DevotionalAnalyticsItem) => {
    setDeletingDate(d.dateString);
  };

  const handleConfirmDelete = async () => {
    if (!deletingDate) return;
    setIsDeleting(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/devotionals/${deletingDate}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete devotional");
      }
      setMessage({ type: "success", text: `Devotional for ${deletingDate} deleted.` });
      setDbDevotionals((prev) => prev.filter((d) => d.dateString !== deletingDate));
      setAnalyticsData((prev) => prev.filter((d) => d.dateString !== deletingDate));
      setDeletingDate(null);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "An error occurred." });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-black text-white selection:bg-neutral-800 relative flex flex-col items-center">
      <div className="absolute top-0 left-1/4 w-125 h-125 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-125 h-125 bg-neutral-900/40 rounded-full blur-[120px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          /* PASSCODE INTERFACE */
          <div className="absolute inset-0 dark:text-white bg-white dark:bg-black flex flex-col items-center justify-center gap-10 z-50 transition-colors duration-700">
            <p className="uppercase text-sm tracking-widest opacity-70">
              Enter Passcode
            </p>

            <div className="flex gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-5 h-5 rounded-full border transition
                  ${pin.length > i ? "bg-black dark:bg-[#ff0000] border-black" : "border-gray-400"}
                  ${isError ? "animate-shake" : ""}`}
                />
              ))}
            </div>

            <div className="flex flex-wrap w-70 justify-center gap-4 relative">
              {KEYS.map((key, i) => (
                <button
                  key={i}
                  onClick={() => handleKeyPress(key)}
                  className={`w-20 h-20 rounded-full ${isError ? "animate-shake" : ""} text-2xl font-medium bg-black/5 active:rounded-xl active:scale-95 dark:text-white dark:bg-white/10 transition duration-200 active:bg-white/20 active:text-white`}
                >
                  {key}
                </button>
              ))}

              {pin.length > 0 && (
                <button
                  onClick={handleBackspace}
                  aria-label="clear button"
                  className="animate-fade absolute left-4 bottom-2 p-4 rounded-full duration-100"
                >
                  <svg
                    className="size-8"
                    viewBox="0 0 16 16"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                  >
                    <path
                      d="m 7 2 c -0.832031 0 -1.558594 0.34375 -2.292969 0.78125 s -1.464843 1.003906 -2.128906 1.597656 c -0.660156 0.597656 -1.253906 1.222656 -1.707031 1.796875 c -0.226563 0.289063 -0.417969 0.5625 -0.570313 0.835938 c -0.152343 0.277343 -0.300781 0.53125 -0.300781 0.988281 s 0.148438 0.710938 0.300781 0.984375 c 0.152344 0.277344 0.34375 0.550781 0.570313 0.835937 c 0.453125 0.578126 1.046875 1.203126 1.707031 1.796876 c 0.664063 0.597656 1.394531 1.164062 2.128906 1.601562 s 1.460938 0.78125 2.292969 0.78125 h 6 c 1.644531 0 3 -1.355469 3 -3 v -6 c 0 -1.644531 -1.355469 -3 -3 -3 z m 1 3 c 0.265625 0 0.519531 0.105469 0.707031 0.292969 l 1.292969 1.292969 l 1.292969 -1.292969 c 0.1875 -0.1875 0.441406 -0.292969 0.707031 -0.292969 s 0.519531 0.105469 0.707031 0.292969 c 0.390625 0.390625 0.390625 1.023437 0 1.414062 l -1.292969 1.292969 l 1.292969 1.292969 c 0.390625 0.390625 0.390625 1.023437 0 1.414062 s -1.023437 0.390625 -1.414062 0 l -1.292969 -1.292969 l -1.292969 1.292969 c -0.390625 0.390625 -1.023437 0.390625 -1.414062 0 s -0.390625 -1.023437 0 -1.414062 l 1.292969 -1.292969 l -1.292969 -1.292969 c -0.390625 -0.390625 -0.390625 -1.023437 0 -1.414062 c 0.1875 -0.1875 0.441406 -0.292969 0.707031 -0.292969 z m 0 0"
                      fill="currentColor"
                    />
                  </svg>
                </button>
              )}
            </div>

            <Link href="/" className="text-sm opacity-50 hover:opacity-100 transition dark:text-white">
              Cancel
            </Link>
          </div>
        ) : (
          /* DASHBOARD */
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-3xl px-6 py-12 z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-neutral-900">
              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="p-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
                  aria-label="Back to devotionals"
                >
                  <IoArrowBack className="size-4" />
                </Link>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-neutral-100 flex items-center gap-2">
                    <FaBookOpen className="text-primary size-5" /> Devotional Admin
                  </h1>
                  <p className="text-xs text-neutral-500">Manage devotionals & view engagement analytics</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSendPush}
                  disabled={isSendingPush}
                  title="Send a test push notification to all subscribed devices"
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-neutral-800 bg-neutral-950 text-xs font-semibold text-neutral-400 hover:text-white hover:border-neutral-700 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaBell className="size-3" />{" "}
                  {isSendingPush ? "Sending..." : "Send Push"}
                </button>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-neutral-800 bg-neutral-950 text-xs font-semibold text-neutral-400 hover:text-white hover:border-neutral-700 transition-all cursor-pointer"
                >
                  <FaSignOutAlt className="size-3" /> Lock Portal
                </button>
              </div>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="flex gap-2 p-1.5 mb-8 rounded-full bg-neutral-950 border border-neutral-900 shadow-xl">
              <button
                type="button"
                onClick={() => setAdminTab("create")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  adminTab === "create"
                    ? "bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                    : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                }`}
              >
                <FaBookOpen className="size-3.5" /> 1. Add Devo
              </button>

              <button
                type="button"
                onClick={() => setAdminTab("analytics")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  adminTab === "analytics"
                    ? "bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                    : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                }`}
              >
                <FaChartLine className="size-3.5" /> 2. Engagement
              </button>

              <button
                type="button"
                onClick={() => setAdminTab("users")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  adminTab === "users"
                    ? "bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                    : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                }`}
              >
                <FaUsers className="size-3.5" /> 3. User Streaks
              </button>

              <Link
                href="/admin/surveys"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-full text-xs font-bold transition-all text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
              >
                <FaChartLine className="size-3.5" /> 4. Surveys
              </Link>
            </div>

            {/* TAB 1: ADD DEVOTIONAL */}
            {adminTab === "create" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <AnimatePresence>
                  {message && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`p-4 mb-6 rounded-2xl border text-sm font-medium ${
                        message.type === "success"
                          ? "bg-green-950/20 border-green-800/40 text-green-400"
                          : "bg-red-950/20 border-red-800/40 text-red-400"
                      }`}
                    >
                      {message.text}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Devotionals Management List */}
                <div className="mb-8 p-5 rounded-2xl bg-neutral-950 border border-neutral-900">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold tracking-wider text-neutral-400 uppercase">
                      Manage Devotionals
                    </h3>
                    <span className="text-[11px] text-neutral-500">
                      {dbDevotionals.length} published
                    </span>
                  </div>

                  {dbDevotionals.length === 0 ? (
                    <p className="text-xs text-neutral-500 py-4 text-center">
                      No devotionals published yet. Create your first one below.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1 no-scrollbar">
                      {dbDevotionals.map((d) => (
                        <div
                          key={d.dateString}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-neutral-900/50 border border-neutral-800"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] font-bold text-neutral-500">
                                Day {d.dayNumber}
                              </span>
                              <span className="text-[10px] text-neutral-600">
                                {d.dateString}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-neutral-200 truncate">
                              {d.topic}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditClick(d)}
                              className="p-2 rounded-lg bg-neutral-800/60 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors cursor-pointer"
                              title="Edit devotional"
                            >
                              <FaPencilAlt className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(d)}
                              className="p-2 rounded-lg bg-neutral-800/60 text-neutral-300 hover:text-primary hover:bg-red-950/40 transition-colors cursor-pointer"
                              title="Delete devotional"
                            >
                              <FaTrash className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Publish Date
                      </label>
                      <DateField
                        required
                        label="Publish date"
                        value={dateString}
                        onChange={setDateString}
                        className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Day Number
                      </label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 197"
                        value={dayNumber}
                        onChange={(e) => setDayNumber(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                      />
                    </div>
                  </div>

                  {displayDate && (
                    <div className="text-xs text-neutral-500 bg-neutral-950/50 px-4 py-2 rounded-lg border border-neutral-900/60">
                      <span className="font-semibold">Generated Display Date:</span> {displayDate}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Topic / Title
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Knowing God Personally"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Scripture Reference
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. John 17:3"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-neutral-950 border border-white/15 space-y-4">
                    <h3 className="text-sm font-bold tracking-wider text-neutral-400 uppercase">
                      Memory Verse
                    </h3>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
                        Verse Quote Text
                      </label>
                      <textarea
                        required
                        placeholder="“And this is life eternal, that they might know thee...”"
                        value={memoryVerse.verse}
                        onChange={(e) => setMemoryVerse({ ...memoryVerse, verse: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
                        Verse Reference
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. John 17:3, KJV"
                        value={memoryVerse.reference}
                        onChange={(e) => setMemoryVerse({ ...memoryVerse, reference: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                      Devotional Body / Explanation
                    </label>
                    <textarea
                      required
                      placeholder="Provide the core content and elaboration of the devotional..."
                      value={explanation}
                      onChange={(e) => setExplanation(e.target.value)}
                      rows={6}
                      className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                        Needed Steps
                      </label>
                      <button
                        type="button"
                        onClick={handleAddStep}
                        className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                      >
                        <FaPlus className="size-2.5" /> Add Step
                      </button>
                    </div>

                    <div className="space-y-3">
                      {neededSteps.map((step, idx) => (
                        <div key={idx} className="flex gap-3 items-center">
                          <span className="font-mono text-xs font-bold text-neutral-500 h-10 w-10 bg-neutral-950 border border-neutral-800 rounded-xl flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Spend 15 minutes in quiet prayer today."
                            value={step}
                            onChange={(e) => handleStepChange(idx, e.target.value)}
                            className="flex-1 px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                          />
                          {neededSteps.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveStep(idx)}
                              className="p-3 text-neutral-500 hover:text-primary transition-colors cursor-pointer"
                            >
                              <FaTrash className="size-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                        Prayer Points
                      </label>
                      <button
                        type="button"
                        onClick={handleAddPrayer}
                        className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                      >
                        <FaPlus className="size-2.5" /> Add Prayer
                      </button>
                    </div>

                    <div className="space-y-3">
                      {prayerPoints.map((prayer, idx) => (
                        <div key={idx} className="flex gap-3 items-center">
                          <span className="font-mono text-xs font-bold text-neutral-500 h-10 w-10 bg-neutral-950 border border-neutral-800 rounded-xl flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Lord, grant me the grace to wait on your timing."
                            value={prayer}
                            onChange={(e) => handlePrayerChange(idx, e.target.value)}
                            className="flex-1 px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-200 outline-none focus:border-primary/50 transition-colors"
                          />
                          {prayerPoints.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemovePrayer(idx)}
                              className="p-3 text-neutral-500 hover:text-primary transition-colors cursor-pointer"
                            >
                              <FaTrash className="size-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 flex flex-col sm:flex-row gap-3">
                    {editingDate && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={loading}
                        className="flex-1 py-4 rounded-full border border-neutral-800 bg-neutral-950 text-neutral-300 font-bold text-sm tracking-widest uppercase transition-all hover:bg-neutral-900 disabled:opacity-50 cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={loading}
                      className={`flex-1 py-4 rounded-full font-bold text-sm tracking-widest uppercase transition-all duration-300 disabled:bg-neutral-800 disabled:text-neutral-500 active:scale-[0.98] shadow-2xl flex items-center justify-center gap-2 cursor-pointer ${
                        editingDate
                          ? "bg-amber-600 hover:bg-amber-600 text-white"
                          : "bg-red-600 hover:bg-red-600 text-white"
                      }`}
                    >
                      {loading ? (
                        "Saving Devotional..."
                      ) : editingDate ? (
                        <>
                          <FaPencilAlt className="size-4" /> Update Devotional
                        </>
                      ) : (
                        <>
                          <FaCheck className="size-4" /> Publish Devotional
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Delete Confirmation Modal */}
                <AnimatePresence>
                  {deletingDate && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
                    >
                      <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="w-full max-w-sm p-6 rounded-4xl bg-neutral-950 border border-neutral-900 shadow-2xl text-left"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2.5 rounded-full bg-red-950/40 border border-red-900/60">
                            <FaTrash className="size-5 text-primary" />
                          </div>
                          <h4 className="text-base font-bold text-neutral-200">
                            Delete Devotional
                          </h4>
                        </div>
                        <p className="text-sm text-neutral-400 mb-1">
                          Are you sure you want to permanently delete the devotional for{" "}
                          <span className="text-white font-semibold">
                            {deletingDate}
                          </span>
                          ?
                        </p>
                        <p className="text-xs text-neutral-500 mb-5">
                          This also removes all comments, views, and visitor records for
                          this date. This action cannot be undone.
                        </p>
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setDeletingDate(null)}
                            disabled={isDeleting}
                            className="px-5 py-2.5 rounded-full text-xs font-semibold text-neutral-400 hover:text-neutral-300 transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-red-600 text-white disabled:bg-neutral-800 disabled:text-neutral-600 transition-all cursor-pointer"
                          >
                            <FaTrash className="size-3" />{" "}
                            {isDeleting ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* TAB 2: DEVOTIONAL ENGAGEMENT ANALYTICS */}
            {adminTab === "analytics" && (
              <AnalyticsSection
                analyticsData={analyticsData}
                analyticsTotals={analyticsTotals}
                analyticsLoading={analyticsLoading}
              />
            )}

            {/* TAB 3: USER LEADERBOARD & STREAKS */}
            {adminTab === "users" && <UserAnalyticsSection />}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}