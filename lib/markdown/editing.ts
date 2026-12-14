/**
 * Pure text helpers for the devotional explanation editor.
 * Each returns the new text plus where the selection should land, so they can be tested without a browser.
 */

export interface EditResult {
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

/**
 * Wraps text[start..end] with `before` and `after` (or unwraps if already wrapped).
 * Preserves leading/trailing spaces outside the markers (common with mobile word selection).
 * With no selection, inserts a placeholder and selects it.
 */
export function wrapSelection(
  text: string,
  start: number,
  end: number,
  before: string,
  after: string,
  placeholder: string,
): EditResult {
  const safeStart = Math.max(0, Math.min(start, text.length));
  const safeEnd = Math.max(safeStart, Math.min(end, text.length));

  if (safeStart === safeEnd) {
    const inserted = `${before}${placeholder}${after}`;
    const next = text.slice(0, safeStart) + inserted + text.slice(safeEnd);
    const selectionStart = safeStart + before.length;
    return { text: next, selectionStart, selectionEnd: selectionStart + placeholder.length };
  }

  const rawSelected = text.slice(safeStart, safeEnd);

  // Case 1: Selected text itself includes the surrounding markers (e.g. "**word**") -> unwrap
  if (
    rawSelected.startsWith(before) &&
    rawSelected.endsWith(after) &&
    rawSelected.length > before.length + after.length
  ) {
    const inner = rawSelected.slice(before.length, rawSelected.length - after.length);
    const next = text.slice(0, safeStart) + inner + text.slice(safeEnd);
    return { text: next, selectionStart: safeStart, selectionEnd: safeStart + inner.length };
  }

  // Case 2: Markers sit immediately outside the selection -> unwrap
  if (
    safeStart >= before.length &&
    text.slice(safeStart - before.length, safeStart) === before &&
    text.slice(safeEnd, safeEnd + after.length) === after
  ) {
    const next =
      text.slice(0, safeStart - before.length) +
      rawSelected +
      text.slice(safeEnd + after.length);
    const selectionStart = safeStart - before.length;
    return { text: next, selectionStart, selectionEnd: selectionStart + rawSelected.length };
  }

  // Keep leading/trailing whitespace outside the markers (mobile double-tap often selects a trailing space)
  const leadMatch = rawSelected.match(/^\s*/);
  const trailMatch = rawSelected.match(/\s*$/);
  const lead = leadMatch ? leadMatch[0] : "";
  const trail = trailMatch ? trailMatch[0] : "";
  const core = rawSelected.slice(lead.length, rawSelected.length - trail.length);

  if (!core) {
    const inserted = `${before}${placeholder}${after}`;
    const next = text.slice(0, safeStart) + inserted + text.slice(safeEnd);
    const selectionStart = safeStart + before.length;
    return { text: next, selectionStart, selectionEnd: selectionStart + placeholder.length };
  }

  const inserted = `${lead}${before}${core}${after}${trail}`;
  const next = text.slice(0, safeStart) + inserted + text.slice(safeEnd);
  const selectionStart = safeStart + lead.length + before.length;
  return { text: next, selectionStart, selectionEnd: selectionStart + core.length };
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
