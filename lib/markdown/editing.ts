/**
 * Pure text helpers for the devotional explanation editor.
 * Each returns the new text plus where the selection should land, so they can be tested without a browser.
 */

export interface EditResult {
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

/** Wraps text[start..end] with `before` and `after`. With no selection, inserts a placeholder and selects it. */
export function wrapSelection(
  text: string,
  start: number,
  end: number,
  before: string,
  after: string,
  placeholder: string,
): EditResult {
  const selected = text.slice(start, end) || placeholder;
  const inserted = `${before}${selected}${after}`;
  const next = text.slice(0, start) + inserted + text.slice(end);
  const selectionStart = start + before.length;
  return { text: next, selectionStart, selectionEnd: selectionStart + selected.length };
}

/** Returns a sanitised https link, or an error message for the person to see. */
export function validateLinkUrl(raw: string): { url: string } | { error: string } {
  const url = raw.trim();
  if (!url) return { error: "Paste a link first." };
  if (/\s/.test(url)) return { error: "A link cannot contain spaces." };
  if (!/^https?:\/\//i.test(url)) return { error: "The link must start with https://" };
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes(".")) return { error: "That link does not look complete." };
  } catch {
    return { error: "That link does not look valid." };
  }
  return { url };
}

/** Builds [label](url) with brackets in the label escaped so the link still renders. */
export function buildLinkMarkdown(label: string, url: string): string {
  const safeLabel = label.replace(/[[\]]/g, "").trim() || "link";
  return `[${safeLabel}](${url})`;
}

/** An image on its own block, with a caption. Surrounding blank lines keep it its own paragraph. */
export function buildImageBlock(url: string, caption: string): { markdown: string; captionOffset: number; captionLength: number } {
  const safeCaption = caption.replace(/[[\]]/g, "").trim();
  const prefix = "\n\n![";
  return {
    markdown: `${prefix}${safeCaption}](${url})\n\n`,
    captionOffset: prefix.length,
    captionLength: safeCaption.length,
  };
}

/** Counts non-empty paragraphs and words, for the editor footer. */
export function explanationStats(text: string): { paragraphs: number; words: number } {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return { paragraphs: blocks.length, words };
}
