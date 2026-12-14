/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef } from "react";
import { renderExplanation } from "@/lib/markdown/explanation";
import { motion, AnimatePresence } from "framer-motion";
import { IoArrowBack, IoMic } from "react-icons/io5";
import { FiCheck, FiTrash, FiPlus, FiEye, FiEdit3 } from "react-icons/fi";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import DevotionalArticle from "../../../components/DevotionalArticle";
import { formatDate } from "@/lib/format-date";
import Preloader from "@/app/components/ui/Preloader";
import { AudioRecordingStudio } from "@/app/components/audio/AudioRecordingStudio";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { saveLocalRecording, getLocalRecordingData } from "@/lib/audio/localAudio";
import type { LocalRecording } from "@/lib/audio/localAudio";
import { prepareRecording } from "@/lib/audio/prepareRecording";

export default function DevotionalEditorPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dateParam =
    searchParams.get("date") || new Date().toISOString().slice(0, 10);

  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Monthly theme (saved separately from the devotional)
  const [themeTitle, setThemeTitle] = useState("");
  const [themeScripture, setThemeScripture] = useState("");
  const [themeDescription, setThemeDescription] = useState("");
  const [themeMessage, setThemeMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [themeSaving, setThemeSaving] = useState(false);
  // The date this devotional was loaded under; null for a devotional that doesn't exist yet
  const [existingDate, setExistingDate] = useState<string | null>(null);

  // Form States
  const [dateString, setDateString] = useState(dateParam);
  const [dayNumber, setDayNumber] = useState("1");
  const [displayDate, setDisplayDate] = useState("");
  const [topic, setTopic] = useState("");
  const [text, setText] = useState("");
  const [memoryVerse, setMemoryVerse] = useState({ verse: "", reference: "" });
  const [explanation, setExplanation] = useState("");
  const explanationRef = useRef<HTMLTextAreaElement | null>(null);
  const explanationImageInput = useRef<HTMLInputElement | null>(null);
  const [showExplanationPreview, setShowExplanationPreview] = useState(false);
  const [uploadingExplanationImage, setUploadingExplanationImage] = useState(false);

  /** Replaces the selected text (or inserts at the cursor) with `text`, then places the cursor after it. */
  const insertIntoExplanation = (text: string, selectStart?: number, selectEnd?: number) => {
    const el = explanationRef.current;
    const start = el?.selectionStart ?? explanation.length;
    const end = el?.selectionEnd ?? explanation.length;
    const next = explanation.slice(0, start) + text + explanation.slice(end);
    setExplanation(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const from = start + (selectStart ?? text.length);
      const to = start + (selectEnd ?? text.length);
      el.setSelectionRange(from, to);
    });
  };

  const addExplanationLink = () => {
    const el = explanationRef.current;
    const selected = el ? explanation.slice(el.selectionStart, el.selectionEnd) : "";
    const url = window.prompt("Paste the link (https://…)")?.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      alert("The link must start with https://");
      return;
    }
    const label = selected || "link text";
    insertIntoExplanation(`[${label}](${url})`);
  };

  const addExplanationImage = async (file: File) => {
    setUploadingExplanationImage(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const token = (await supabase?.auth.getSession())?.data?.session?.access_token;
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/devotional-images", {
        method: "POST",
        headers: { Authorization: `Bearer ${token ?? ""}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Image upload failed");
      // Own paragraph so the image renders as its own block
      insertIntoExplanation(`\n\n![Image caption](${data.url})\n\n`, 4, 4 + "Image caption".length);
    } catch (err: any) {
      alert(err.message || "Image upload failed");
    } finally {
      setUploadingExplanationImage(false);
    }
  };
  const [neededSteps, setNeededSteps] = useState<string[]>([""]);
  const [prayerPoints, setPrayerPoints] = useState<string[]>([""]);

  // Devotional audio studio
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [existingAudioUrl, setExistingAudioUrl] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [pendingRecording, setPendingRecording] = useState<LocalRecording | null>(null);
  const [audioSaving, setAudioSaving] = useState(false);
  const [audioMessage, setAudioMessage] = useState<string | null>(null);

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

  // Fetch devotional if editing existing date, or pre-populate sequential day number
  useEffect(() => {
    async function loadDevotionalData() {
      try {
        setFetching(true);
        const res = await fetch(
          `/api/devotionals/${encodeURIComponent(dateParam)}`,
        );
        if (res.ok) {
          const data = await res.json();
          if (data.devotional) {
            const d = data.devotional;
            setExistingDate(dateParam);
            setDayNumber(String(d.dayNumber || 1));
            setTopic(d.topic || "");
            setText(d.text || "");
            setMemoryVerse(d.memoryVerse || { verse: "", reference: "" });
            setExplanation(d.explanation || "");
            setNeededSteps(
              Array.isArray(d.neededSteps) && d.neededSteps.length
                ? d.neededSteps
                : [""],
            );
            setPrayerPoints(
              Array.isArray(d.prayerPoints) && d.prayerPoints.length
                ? d.prayerPoints
                : [""],
            );
          }
        } else {
          // If not found, fetch latest to calculate next day number
          const listRes = await fetch("/api/devotionals");
          if (listRes.ok) {
            const listData = await listRes.json();
            if (listData.devotionals && listData.devotionals.length > 0) {
              const latest =
                listData.devotionals[listData.devotionals.length - 1];
              if (latest.dayNumber) {
                setDayNumber(String(latest.dayNumber + 1));
              }
            }
          }
        }
      } catch (err) {
        console.error("Error loading devotional:", err);
      } finally {
        setFetching(false);
      }
    }

    loadDevotionalData();
  }, [dateParam]);

  const handleAddStep = () => setNeededSteps([...neededSteps, ""]);
  const handleStepChange = (index: number, val: string) => {
    const updated = [...neededSteps];
    updated[index] = val;
    setNeededSteps(updated);
  };
  const handleRemoveStep = (index: number) => {
    if (neededSteps.length > 1)
      setNeededSteps(neededSteps.filter((_, i) => i !== index));
  };

  const handleAddPrayer = () => setPrayerPoints([...prayerPoints, ""]);
  const handlePrayerChange = (index: number, val: string) => {
    const updated = [...prayerPoints];
    updated[index] = val;
    setPrayerPoints(updated);
  };
  const handleRemovePrayer = (index: number) => {
    if (prayerPoints.length > 1)
      setPrayerPoints(prayerPoints.filter((_, i) => i !== index));
  };

  // A local draft and a published recording are different states. Never hide a failed upload.
  useEffect(() => {
    let previewUrl: string | null = null;
    let cancelled = false;
    (async () => {
      setExistingAudioUrl(null);
      setAudioDuration(0);
      setPendingRecording(null);
      setAudioMessage(null);
      try {
        const local = await getLocalRecordingData(dateString).catch(() => null);
        if (cancelled) return;
        if (local && !local.uploaded) {
          previewUrl = URL.createObjectURL(local.blob);
          setExistingAudioUrl(previewUrl);
          setAudioDuration(local.durationSeconds ?? 0);
          setPendingRecording(local);
          setAudioMessage("Saved on this device only. Upload this recording to make it available to listeners.");
          return;
        }
        const res = await fetch(`/api/devotionals/${encodeURIComponent(dateString)}/audio`, { cache: "no-store" });
        const data = res.ok ? await res.json() : null;
        if (cancelled) return;
        if (data?.audioUrl) {
          setExistingAudioUrl(data.audioUrl);
          setAudioDuration(data.durationSeconds ?? 0);
          setAudioMessage("Recording uploaded and available to listeners.");
          return;
        }
        if (local && !cancelled) {
          previewUrl = URL.createObjectURL(local.blob);
          setExistingAudioUrl(previewUrl);
          setAudioDuration(local.durationSeconds ?? 0);
          setPendingRecording(local);
          setAudioMessage("Showing the device copy. Upload it again to restore the recording online.");
        }
        if (!res.ok) throw new Error("Could not check the published recording. Please try again.");
      } catch (err) {
        console.error("Could not load recording:", err);
        if (!cancelled) setAudioMessage(err instanceof Error ? err.message : "Could not load recording.");
      }
    })();
    return () => {
      cancelled = true;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [dateString]);

  useEffect(() => {
    if (!pendingRecording) return;
    const url = URL.createObjectURL(pendingRecording.blob);
    setExistingAudioUrl(url);
    setAudioDuration(pendingRecording.durationSeconds ?? 0);
    return () => URL.revokeObjectURL(url);
  }, [pendingRecording]);

  const uploadRecording = async (blob: Blob, duration: number) => {
    setAudioSaving(true);
    setAudioMessage(null);
    let keptOnDevice = false;
    try {
      await saveLocalRecording(dateString, blob, duration);
      keptOnDevice = true;
    } catch (err) {
      console.error("Could not keep a copy on this device:", err);
    }
    setPendingRecording({ blob, durationSeconds: duration, savedAt: Date.now(), uploaded: false });
    try {
      // Legacy phone drafts did not save their length or WebM timing metadata.
      const preparedRecording = await prepareRecording(blob, duration);
      blob = preparedRecording.blob;
      duration = preparedRecording.durationSeconds;
      if (keptOnDevice) await saveLocalRecording(dateString, blob, duration).catch(console.error);
      setPendingRecording({ blob, durationSeconds: duration, savedAt: Date.now(), uploaded: false });
      const supabase = createSupabaseBrowserClient();
      const token = (await supabase?.auth.getSession())?.data?.session?.access_token;
      if (!token) throw new Error("Sign in with your admin account before uploading.");
      const endpoint = `/api/admin/devotionals/${encodeURIComponent(dateString)}/audio`;
      const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
      const prepared = await fetch(endpoint, {
        method: "POST", headers, body: JSON.stringify({ contentType: blob.type, size: blob.size }),
      });
      const target = await prepared.json().catch(() => null);
      if (!prepared.ok) throw new Error(target?.error || `Upload could not start (${prepared.status}).`);
      const { error: uploadError } = await supabase!.storage.from(target.bucket)
        .uploadToSignedUrl(target.storagePath, target.uploadToken, blob, { contentType: blob.type });
      if (uploadError) throw new Error(uploadError.message);
      const res = await fetch(endpoint, {
        method: "PUT", headers,
        body: JSON.stringify({ storagePath: target.storagePath, durationSeconds: Math.round(duration) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || `Upload failed (${res.status}). Please try again.`);
      if (!data?.audioUrl) throw new Error("The server did not confirm the upload. Please try again.");
      await saveLocalRecording(dateString, blob, duration, true).catch(console.error);
      setExistingAudioUrl(data.audioUrl);
      setAudioDuration(data.durationSeconds ?? duration);
      setPendingRecording(null);
      setAudioMessage(keptOnDevice ? "Saved on this device and uploaded for listeners." : "Uploaded for listeners. This browser could not keep a device copy.");
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Upload failed.";
      const error = new Error(`${detail} ${keptOnDevice ? "Your recording is saved on this device; use Retry upload." : "Keep this page open and retry; the device copy could not be saved."}`);
      setAudioMessage(error.message);
      throw error;
    } finally {
      setAudioSaving(false);
    }
  };

  // Load the theme for the publish date's month, so the form shows what is saved
  useEffect(() => {
    const monthKey = dateString.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(monthKey)) return;
    let cancelled = false;
    fetch(`/api/devotional/theme?month=${monthKey}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setThemeTitle(data.title ?? "");
        setThemeScripture(data.scripture ?? "");
        setThemeDescription(data.description ?? "");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [dateString]);

  const handleSaveTheme = async () => {
    setThemeSaving(true);
    setThemeMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const session = (await supabase?.auth.getSession())?.data?.session;
      if (!session?.access_token) {
        throw new Error("Sign in as an admin to save the theme.");
      }
      const res = await fetch("/api/admin/monthly-theme", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          monthKey: dateString.slice(0, 7),
          title: themeTitle,
          scripture: themeScripture,
          description: themeDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save theme");
      setThemeMessage({
        type: "success",
        text: `Theme saved for ${dateString.slice(0, 7)}.`,
      });
    } catch (err: any) {
      setThemeMessage({ type: "error", text: err.message || "Failed to save theme" });
    } finally {
      setThemeSaving(false);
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
      // Publishing must not silently leave the current recording only on this phone.
      if (pendingRecording) await uploadRecording(pendingRecording.blob, pendingRecording.durationSeconds ?? 0);
      // An existing devotional is updated in place (even if its date changed).
      // Only a devotional that doesn't exist yet is created.
      const res = existingDate
        ? await fetch(`/api/devotionals/${encodeURIComponent(existingDate)}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/devotionals", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save devotional");
      setExistingDate(dateString);

      setMessage({
        type: "success",
        text: "Devotional saved and published successfully!",
      });
      setTimeout(() => router.push("/admin/devotionals"), 1200);
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "An error occurred while saving.",
      });
    } finally {
      setLoading(false);
    }
  };

// Complete devotional recording script for the teleprompter
const recordingScript = [
  topic.trim()
    ? `Today's Topic: ${topic.trim()}`
    : "",

  text.trim()
    ? `Bible Text:\n${text.trim()}`
    : "",

  memoryVerse.verse.trim() || memoryVerse.reference.trim()
    ? `Memory Verse:\n${memoryVerse.verse.trim()}${
        memoryVerse.reference.trim()
          ? `\n${memoryVerse.reference.trim()}`
          : ""
      }`
    : "",

  explanation.trim()
    ? `Explanation:\n${explanation.trim()}`
    : "",

  neededSteps.some((step) => step.trim())
    ? `Needed Steps:\n${neededSteps
        .filter((step) => step.trim())
        .map((step, index) => `${index + 1}. ${step.trim()}`)
        .join("\n\n")}`
    : "",

  prayerPoints.some((prayer) => prayer.trim())
    ? `Prayer Points:\n${prayerPoints
        .filter((prayer) => prayer.trim())
        .map((prayer, index) => `${index + 1}. ${prayer.trim()}`)
        .join("\n\n")}`
    : "",
]
  .filter(Boolean)
  .join("\n\n\n");


  return (
    <div className="w-full pb-8 space-y-8">
      {/* Top Header & Switcher */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between pb-6 border-b border-neutral-900">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/devotionals"
            className="p-2.5 rounded-full bg-black border border-white/15 text-neutral-400 hover:text-white transition-colors"
          >
            <IoArrowBack className="size-4" />
          </Link>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white">
              Create New/Edit (
              {formatDate(dateString, { includeWeekday: true })})
            </h1>
            <p className="text-xs text-neutral-500">
              Day {dayNumber} • {displayDate}
            </p>
          </div>
        </div>

        {/* Edit / Preview Tabs */}
        <div className="flex items-center p-1 rounded-full bg-black border border-neutral-900 ">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`flex items-center flex-1 justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === "edit"
                ? "bg-red-600 text-white shadow-md"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <FiEdit3 size={13} /> Editor
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`flex flex-1 items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === "preview"
                ? "bg-red-600 text-white shadow-md"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <FiEye size={13} /> Preview
          </button>
        </div>
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-2xl border text-sm font-medium ${
              message.type === "success"
                ? "bg-emerald-950/20 border-emerald-800/40 text-emerald-400"
                : "bg-red-950/20 border-red-800/40 text-red-400"
            }`}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      {fetching ? (
        <div className="py-24 text-center text-xs font-mono text-neutral-500">
          <Preloader />
        </div>
      ) : activeTab === "preview" ? (
        /* READER PREVIEW SUBPAGE VIEW */
        <div className="p-8 rounded-3xl bg-black border border-white/15">
          <DevotionalArticle
            devotional={{
              dateString,
              dayNumber: parseInt(dayNumber, 10) || 1,
              displayDate,
              topic: topic || "Untitled Devotional",
              text: text || "Scripture Reference",
              memoryVerse,
              explanation: explanation || "Devotional explanation body...",
              neededSteps,
              prayerPoints,
            }}
            monthTheme={themeTitle || "Monthly theme"}
            viewsCount={142}
          />
        </div>
      ) : (
        /* EDIT FORM (Bottom-Border-Only Inputs & Auto-Growing Textareas) */
        <>
         {/* Integrated Section inside DevotionalEditorContent.tsx  */}
          <div className="md:p-6 rounded-3xl bg-black md:border border-white/15 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Devotional Voice Audio
                </h3>
                <p className="text-[11px] text-neutral-500">
                  Record audio for this devotional.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsStudioOpen(true)}
                className="px-4 py-2 rounded-full bg-red-600/10 border border-red-500/20 text-red-500 font-bold text-xs flex items-center gap-1.5 hover:bg-red-600/20 transition-all cursor-pointer"
              >
                <IoMic className="size-4" />
                {existingAudioUrl ? "Re-record Audio" : "Record Voice"}
              </button>
            </div>

            {existingAudioUrl && (
              <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800">
                <audio src={existingAudioUrl} controls className="w-full h-8" />
                {audioDuration > 0 && <p className="mt-2 text-xs text-neutral-400">Duration: {Math.floor(audioDuration / 60)}:{String(Math.floor(audioDuration % 60)).padStart(2, "0")}</p>}
              </div>
            )}

            {audioMessage && <p role="status" className="text-xs text-neutral-300">{audioMessage}</p>}
            {pendingRecording && (
              <button
                type="button"
                disabled={audioSaving || loading}
                onClick={() => void uploadRecording(pendingRecording.blob, pendingRecording.durationSeconds ?? 0).catch(() => {})}
                className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                {audioSaving ? "Uploading recording…" : "Retry upload"}
              </button>
            )}
           <AudioRecordingStudio
  isOpen={isStudioOpen}
  onClose={() => setIsStudioOpen(false)}
  dateString={dateString}
  initialScript={recordingScript}
  onSaveAudio={uploadRecording}
/>
          </div>
          {/* Monthly Theme: applies to the whole month of the publish date */}
          <div className="md:p-6 rounded-3xl bg-black md:border border-white/15 space-y-5">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Monthly Theme
              </span>
              <p className="text-[11px] text-neutral-500">
                Shown for {dateString.slice(0, 7) || "this month"}. Months without a theme keep the last one you saved.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Theme Title
              </label>
              <input
                type="text"
                placeholder="e.g. Abiding In Him"
                value={themeTitle}
                onChange={(e) => setThemeTitle(e.target.value)}
                className="w-full bg-transparent text-sm text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Anchor Scripture (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. John 15:5"
                value={themeScripture}
                onChange={(e) => setThemeScripture(e.target.value)}
                className="w-full bg-transparent text-sm text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Description (optional)
              </label>
              <textarea
                rows={2}
                value={themeDescription}
                onChange={(e) => setThemeDescription(e.target.value)}
                className="w-full bg-transparent text-sm text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors resize-none"
              />
            </div>

            {themeMessage && (
              <p className={`text-xs ${themeMessage.type === "success" ? "text-emerald-400" : "text-red-400"}`}>
                {themeMessage.text}
              </p>
            )}

            <button
              type="button"
              onClick={handleSaveTheme}
              disabled={themeSaving || !themeTitle.trim()}
              className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              {themeSaving ? "Saving theme..." : "Save Monthly Theme"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:p-6 rounded-3xl bg-black md:border border-white/15">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  Publish Date
                </label>
                <input
                  type="date"
                  required
                  value={dateString}
                  onChange={(e) => setDateString(e.target.value)}
                  className="w-full bg-transparent text-sm text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  Day Number
                </label>
                <input
                  type="number"
                  required
                  value={dayNumber}
                  onChange={(e) => setDayNumber(e.target.value)}
                  className="w-full bg-transparent text-sm text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors font-mono"
                />
              </div>
            </div>

            <div className="md:p-6 rounded-3xl bg-black md:border border-white/15 space-y-6">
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
                  className="w-full bg-transparent text-lg font-bold text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="flex gap-4 w-full">
                <div className="w-full">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    Scripture Reference
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John 17:3"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full bg-transparent text-sm text-neutral-300 pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors"
                  />
                </div>

                <div className="w-full">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Verse Reference
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="John 17:3, KJV"
                    value={memoryVerse.reference}
                    onChange={(e) =>
                      setMemoryVerse({
                        ...memoryVerse,
                        reference: e.target.value,
                      })
                    }
                    className="w-full bg-transparent text-sm text-white pb-2 border-b border-white/15 focus:border-primary outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-2">
                <div className="">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Memory Verse Quote
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="“And this is life eternal...”"
                    value={memoryVerse.verse}
                    onChange={(e) =>
                      setMemoryVerse({ ...memoryVerse, verse: e.target.value })
                    }
                    className="w-full text-sm text-neutral-200 p-4 border-b border-white/15 focus:border-primary outline-none transition-colors resize-y min-h-20"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Devotional Body / Explanation
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={addExplanationLink}
                      className="px-3 py-1.5 rounded-full border border-white/15 text-xs font-semibold text-red-400 hover:bg-white/5 cursor-pointer"
                    >
                      Add link
                    </button>
                    <button
                      type="button"
                      onClick={() => explanationImageInput.current?.click()}
                      disabled={uploadingExplanationImage}
                      className="px-3 py-1.5 rounded-full border border-white/15 text-xs font-semibold text-neutral-200 hover:bg-white/5 cursor-pointer disabled:opacity-50"
                    >
                      {uploadingExplanationImage ? "Uploading…" : "Add image"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowExplanationPreview((v) => !v)}
                      className="px-3 py-1.5 rounded-full border border-white/15 text-xs font-semibold text-neutral-200 hover:bg-white/5 cursor-pointer"
                    >
                      {showExplanationPreview ? "Edit" : "Preview"}
                    </button>
                    <input
                      ref={explanationImageInput}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) addExplanationImage(file);
                      }}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-neutral-500 mb-2">
                  Leave a blank line to start a new paragraph. Select text and press Add link to make it a red link.
                </p>
                {showExplanationPreview ? (
                  <div className="min-h-40 p-4 bg-black/50 text-sm text-neutral-300 leading-relaxed space-y-4 border-b border-white/15">
                    {explanation.trim() ? renderExplanation(explanation) : <p className="text-neutral-600">Nothing to preview yet.</p>}
                  </div>
                ) : (
                <textarea
                  ref={explanationRef}
                  required
                  rows={6}
                  placeholder="Elaborate on the devotional message..."
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="w-full bg-black/50 text-sm text-neutral-200 p-4 border-b border-white/15 focus:border-primary outline-none transition-colors resize-y min-h-40"
                />
                )}
              </div>
            </div>

            {/* Needed Steps & Prayer Points */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 ">
              <div className="md:p-6 rounded-3xl bg-black md:border border-white/15 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Needed Steps
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddStep}
                    className="text-xs font-bold text-primary hover:text-red-400 flex items-center gap-1"
                  >
                    <FiPlus size={12} /> Add Step
                  </button>
                </div>
                <div className="space-y-3">
                  {neededSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <span className="font-mono text-xs font-bold text-neutral-500 w-6">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="Step instruction..."
                        value={step}
                        onChange={(e) => handleStepChange(idx, e.target.value)}
                        className="flex-1 bg-transparent text-xs text-white py-2 border-b border-white/15 focus:border-primary outline-none"
                      />
                      {neededSteps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStep(idx)}
                          className="text-neutral-500 hover:text-primary p-1"
                        >
                          <FiTrash size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:p-6 rounded-3xl bg-black md:border border-white/15 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Prayer Points
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddPrayer}
                    className="text-xs font-bold text-primary hover:text-red-400 flex items-center gap-1"
                  >
                    <FiPlus size={12} /> Add Prayer
                  </button>
                </div>
                <div className="space-y-3">
                  {prayerPoints.map((prayer, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <span className="font-mono text-xs font-bold text-neutral-500 w-6">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="Prayer point..."
                        value={prayer}
                        onChange={(e) =>
                          handlePrayerChange(idx, e.target.value)
                        }
                        className="flex-1 bg-transparent text-xs text-white py-2 border-b border-white/15 focus:border-primary outline-none"
                      />
                      {prayerPoints.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePrayer(idx)}
                          className="text-neutral-500 hover:text-primary p-1"
                        >
                          <FiTrash size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 md:gap-4">
              <Link
                href="/admin/devotionals"
                className="px-6 py-3 rounded-full border border-white/15 bg-black text-xs font-bold text-neutral-300 hover:bg-black transition-all"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading || audioSaving}
                className="w-full md:w-auto px-8 py-3 rounded-full bg-red-600 hover:bg-primary text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-950/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FiCheck size={16} />
                {loading ? "Saving Devotional..." : "Publish Devotional"}
              </button>
            </div>
          </form>
         
        </>
      )}
    </div>
  );
}
