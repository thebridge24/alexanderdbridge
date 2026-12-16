"use client";

import React, { useEffect, useRef, useState } from "react";
import { renderExplanation } from "@/lib/markdown/explanation";
import {
  wrapSelection,
  validateLinkUrl,
  buildLinkMarkdown,
  buildImageBlock,
  explanationStats,
} from "@/lib/markdown/editing";

interface ExplanationEditorProps {
  value: string;
  onChange: (next: string) => void;
  /** Uploads an image and resolves to its public URL */
  onUploadImage: (file: File) => Promise<string>;
}

const BUTTON =
  "px-3 h-8 rounded-full border border-white/15 text-xs font-semibold text-neutral-200 hover:bg-white/10 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

export function ExplanationEditor({ value, onChange, onUploadImage }: ExplanationEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const linkRangeRef = useRef<{ start: number; end: number } | null>(null);
  const [hasSelection, setHasSelection] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const stats = explanationStats(value);

  const syncSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    selectionRef.current = { start, end };
    setHasSelection(end > start);
  };

  /** Captures an active non-empty selection right before a touch tap can blur the textarea on mobile. */
  const snapshotLiveSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    if (end > start) {
      selectionRef.current = { start, end };
      setHasSelection(true);
    }
  };

  useEffect(() => {
    const handleSelectionChange = () => {
      const el = textareaRef.current;
      if (!el || document.activeElement !== el) return;
      const start = el.selectionStart ?? 0;
      const end = el.selectionEnd ?? 0;
      selectionRef.current = { start, end };
      setHasSelection(end > start);
    };
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  }, []);

  /** Replace the text between start and end, then select [selectStart, selectEnd) in the new text. */
  const commit = (next: string, selectStart: number, selectEnd = selectStart) => {
    selectionRef.current = { start: selectStart, end: selectEnd };
    setHasSelection(selectEnd > selectStart);
    onChange(next);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(selectStart, selectEnd);
    });
  };

  const currentSelection = () => {
    const el = textareaRef.current;
    const clamp = (n: number) => Math.max(0, Math.min(n, value.length));
    if (el && el.selectionStart !== el.selectionEnd) {
      return { start: clamp(el.selectionStart), end: clamp(el.selectionEnd) };
    }
    if (selectionRef.current.start !== selectionRef.current.end) {
      return {
        start: clamp(selectionRef.current.start),
        end: clamp(selectionRef.current.end),
      };
    }
    const pos = clamp(el?.selectionStart ?? selectionRef.current.start);
    return { start: pos, end: pos };
  };

  const applyBold = () => {
    const { start, end } = currentSelection();
    const r = wrapSelection(value, start, end, "**", "**", "bold text");
    commit(r.text, r.selectionStart, r.selectionEnd);
  };

  const openLink = () => {
    const range = currentSelection();
    linkRangeRef.current = range;
    setLinkLabel(value.slice(range.start, range.end));
    setLinkUrl("");
    setLinkError(null);
    setLinkOpen(true);
    requestAnimationFrame(() => document.getElementById("explanation-link-url")?.focus());
  };

  const insertLink = () => {
    const checked = validateLinkUrl(linkUrl);
    if ("error" in checked) {
      setLinkError(checked.error);
      return;
    }
    const { start, end } = linkRangeRef.current ?? currentSelection();
    const md = buildLinkMarkdown(linkLabel, checked.url);
    const next = value.slice(0, start) + md + value.slice(end);
    linkRangeRef.current = null;
    setLinkOpen(false);
    commit(next, start + md.length);
  };

  const insertImage = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    try {
      const url = await onUploadImage(file);
      const { start, end } = currentSelection();
      const block = buildImageBlock(url, "Image caption");
      const next = value.slice(0, start) + block.markdown + value.slice(end);
      // Select the caption so typing replaces it
      commit(next, start + block.captionOffset, start + block.captionOffset + block.captionLength);
    } catch (err) {
      setUploadError(err instanceof Error && err.message ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "b") {
      e.preventDefault();
      applyBold();
    } else if (mod && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openLink();
    }
  };

  const writePane = (
    <div className="space-y-2">
      <textarea
        ref={textareaRef}
        required
        rows={10}
        value={value}
        onChange={(e) => {
          selectionRef.current = {
            start: e.target.selectionStart ?? e.target.value.length,
            end: e.target.selectionEnd ?? e.target.value.length,
          };
          setHasSelection(selectionRef.current.end > selectionRef.current.start);
          onChange(e.target.value);
        }}
        onSelect={syncSelection}
        onKeyUp={syncSelection}
        onMouseUp={syncSelection}
        onTouchEnd={syncSelection}
        onClick={syncSelection}
        onKeyDown={onKeyDown}
        placeholder={"Write the devotional explanation.\n\nLeave a blank line to start a new paragraph."}
        aria-label="Devotional explanation"
        className="w-full bg-black/50 text-sm leading-relaxed text-neutral-200 p-4 rounded-none border-b border-white/15 focus:border-primary outline-none transition-colors resize-y min-h-56"
      />
    </div>
  );

  const previewPane = (
    <div
      aria-label="Preview"
      className="min-h-56 p-4 rounded-none border-b border-white/15 bg-black/30 text-sm md:text-base text-neutral-300 leading-relaxed space-y-4"
    >
      {value.trim() ? (
        renderExplanation(value, { dropCap: true })
      ) : (
        <p className="text-neutral-600">The preview appears here as you write.</p>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onTouchStart={snapshotLiveSelection}
            onClick={applyBold}
            className={`${BUTTON} ${hasSelection ? "border-white/40 bg-white/15 text-white" : ""}`}
            title="Bold (Ctrl/⌘ + B)"
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onTouchStart={snapshotLiveSelection}
            onClick={openLink}
            className={`${BUTTON} text-red-400 ${hasSelection ? "border-red-400/50 bg-red-500/10" : ""}`}
            title="Link (Ctrl/⌘ + K)"
          >
            Link
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onTouchStart={snapshotLiveSelection}
            onClick={() => imageInputRef.current?.click()}
            disabled={uploading}
            className={BUTTON}
            title="Upload an image"
          >
            {uploading ? "Uploading…" : "Image"}
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) insertImage(file);
            }}
          />
        </div>

        {/* Write / Preview switch (small screens); side by side on wide screens */}
        <div className="inline-flex p-0.5 rounded-full bg-neutral-900 border border-white/10 md:hidden">
          {(["write", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 h-7 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                tab === t ? "bg-white text-black" : "text-neutral-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Link box */}
      {linkOpen && (
        <div className="p-4 rounded-2xl bg-neutral-950 border border-red-900/50 space-y-3">
          <div className="text-xs text-neutral-400">
            Link text: <span className="text-red-400 font-semibold">{linkLabel || "link"}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="explanation-link-url"
              type="url"
              inputMode="url"
              value={linkUrl}
              onChange={(e) => {
                setLinkUrl(e.target.value);
                setLinkError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  insertLink();
                }
                if (e.key === "Escape") setLinkOpen(false);
              }}
              placeholder="https://"
              className="flex-1 h-10 px-3 rounded-full bg-black border border-white/15 text-sm text-white focus:border-red-600 outline-none"
            />
            <div className="flex gap-2">
              <button type="button" onClick={insertLink} className={`${BUTTON} h-10 bg-red-600 border-red-600 text-white`}>
                Insert link
              </button>
              <button type="button" onClick={() => setLinkOpen(false)} className={`${BUTTON} h-10`}>
                Cancel
              </button>
            </div>
          </div>
          {linkError && <p className="text-xs text-red-400">{linkError}</p>}
        </div>
      )}

      {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}

      {/* Write and preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={tab === "write" ? "block" : "hidden md:block"}>{writePane}</div>
        <div className={tab === "preview" ? "block" : "hidden md:block"}>
          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">Preview</div>
          {previewPane}
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap justify-between gap-2 text-[11px] text-neutral-500">
        <span>
          {stats.paragraphs} {stats.paragraphs === 1 ? "paragraph" : "paragraphs"} · {stats.words}{" "}
          {stats.words === 1 ? "word" : "words"}
        </span>
        <span>Blank line = new paragraph · Ctrl/⌘+B bold · Ctrl/⌘+K link</span>
      </div>
    </div>
  );
}
