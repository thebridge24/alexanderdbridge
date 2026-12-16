export interface ParsedDevotional {
  dayNumber?: string;
  topic?: string;
  text?: string;
  memoryVerse?: {
    verse: string;
    reference: string;
  };
  explanation?: string;
  neededSteps?: string[];
  prayerPoints?: string[];
}

function stripMarkdownBold(str: string): string {
  return str.replace(/\*\*(.*?)\*\*/g, "$1").trim();
}

function markdownBoldToHtml(str: string): string {
  return str.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
}

function cleanLinePrefix(line: string): string {
  return line
    .replace(/^\*\*|\*\*$/g, "")
    .trim();
}

function extractNumberedOrBulletedItems(sectionBlock: string): string[] {
  const lines = sectionBlock
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const items: string[] = [];
  let current = "";

  for (const rawLine of lines) {
    const cleaned = cleanLinePrefix(rawLine);
    // Ignore sub-labels if any
    if (/^(needed steps|prayer points)\s*:?$/i.test(cleaned)) continue;

    const startsNewItem = /^(\d+[\).\]]|[-*•])\s+/.test(cleaned);
    if (startsNewItem) {
      if (current) items.push(markdownBoldToHtml(current.trim()));
      current = cleaned.replace(/^(\d+[\).\]]|[-*•])\s+/, "").trim();
    } else if (current) {
      current = `${current} ${cleaned}`;
    } else {
      current = cleaned;
    }
  }

  if (current) items.push(markdownBoldToHtml(current.trim()));
  return items.filter(Boolean);
}

function parseMemoryVerseBlock(block: string): { verse: string; reference: string } {
  const lines = block
    .split(/\r?\n/)
    .map((l) => cleanLinePrefix(l))
    .filter(Boolean);

  if (lines.length === 0) {
    return { verse: "", reference: "" };
  }

  let reference = "";
  let verseLines = [...lines];

  const lastLine = lines[lines.length - 1];
  // Match standalone scripture reference line like "**Romans 5:12**" or "John 3:16 (KJV)"
  const isStandaloneRef =
    lines.length > 1 &&
    (/^\*\*.+\*\*$/.test(lines[lines.length - 1]) ||
      /^[1-3]?\s?[A-Z][a-zA-Z]+\s+\d+:\d+(?:-\d+)?(?:\s*\([A-Z0-9]+\))?$/.test(
        lastLine,
      ));

  if (isStandaloneRef) {
    reference = stripMarkdownBold(lastLine);
    verseLines = lines.slice(0, -1);
  }

  const verse = stripMarkdownBold(verseLines.join(" "))
    .replace(/^["“]|["”]$/g, "")
    .trim();

  return { verse, reference };
}

export function isFullDevotionalFormat(raw: string): boolean {
  const normalized = raw.replace(/\r\n/g, "\n");
  const hasMarkers =
    /(?:^|\n)\s*(?:\*\*)?(?:topic|text|explanation|needed steps|prayer points)(?:\*\*)?\s*:/i.test(
      normalized,
    );
  return hasMarkers && normalized.length > 80;
}

export function parseDevotionalText(rawText: string): ParsedDevotional {
  const text = rawText.replace(/\r\n/g, "\n").trim();
  const result: ParsedDevotional = {};

  // 1. Extract Day Number from top line like "**Day 348: What Did Man Lose?**" or "Day 348 -"
  const dayMatch = text.match(/day\s+(\d+)\b/i);
  if (dayMatch?.[1]) {
    result.dayNumber = dayMatch[1];
  }

  // Known section header regexes
  const headerPatterns: {
    key: "topic" | "text" | "memoryVerse" | "explanation" | "neededSteps" | "prayerPoints";
    regex: RegExp;
  }[] = [
    {
      key: "topic",
      regex: /(?:^|\n)\s*(?:\*\*)?topic(?:\*\*)?\s*:?\s*(?:\*\*)?/i,
    },
    {
      key: "text",
      regex: /(?:^|\n)\s*(?:\*\*)?text(?:\*\*)?\s*:?\s*(?:\*\*)?/i,
    },
    {
      key: "memoryVerse",
      regex: /(?:^|\n)\s*(?:\*\*)?memory\s+verse(?:\s*\([^)]*\))?(?:\*\*)?\s*:?\s*(?:\*\*)?/i,
    },
    {
      key: "explanation",
      regex: /(?:^|\n)\s*(?:\*\*)?explanation(?:\*\*)?\s*:?\s*(?:\*\*)?/i,
    },
    {
      key: "neededSteps",
      regex: /(?:^|\n)\s*(?:\*\*)?needed\s+steps(?:\*\*)?\s*:?\s*(?:\*\*)?/i,
    },
    {
      key: "prayerPoints",
      regex: /(?:^|\n)\s*(?:\*\*)?prayer\s+points(?:\*\*)?\s*:?\s*(?:\*\*)?/i,
    },
  ];

  // Find start & end indices of each matched section
  type FoundSection = {
    key: (typeof headerPatterns)[number]["key"];
    start: number;
    contentStart: number;
  };

  const found: FoundSection[] = [];

  for (const { key, regex } of headerPatterns) {
    const match = regex.exec(text);
    if (match && typeof match.index === "number") {
      found.push({
        key,
        start: match.index,
        contentStart: match.index + match[0].length,
      });
    }
  }

  found.sort((a, b) => a.start - b.start);

  for (let i = 0; i < found.length; i++) {
    const current = found[i];
    const nextStart = i + 1 < found.length ? found[i + 1].start : text.length;
    const rawSlice = text.slice(current.contentStart, nextStart).trim();

    if (current.key === "topic") {
      const firstLine = rawSlice.split("\n")[0] || "";
      result.topic = stripMarkdownBold(firstLine);
    } else if (current.key === "text") {
      const firstLine = rawSlice.split("\n")[0] || "";
      result.text = stripMarkdownBold(firstLine);
    } else if (current.key === "memoryVerse") {
      result.memoryVerse = parseMemoryVerseBlock(rawSlice);
    } else if (current.key === "explanation") {
      const paras = rawSlice
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${markdownBoldToHtml(p)}</p>`);
      result.explanation = paras.join("\n");
    } else if (current.key === "neededSteps") {
      const steps = extractNumberedOrBulletedItems(rawSlice);
      if (steps.length > 0) result.neededSteps = steps;
    } else if (current.key === "prayerPoints") {
      const prayers = extractNumberedOrBulletedItems(rawSlice);
      if (prayers.length > 0) result.prayerPoints = prayers;
    }
  }

  // Fallback topic from "Day 348: What Did Man Lose?" if Topic: wasn't present
  if (!result.topic) {
    const titleFromDay = text.match(/^\s*(?:\*\*)?day\s+\d+\s*[:\-–—]\s*(.+?)(?:\*\*)?$/im);
    if (titleFromDay?.[1]) {
      result.topic = stripMarkdownBold(titleFromDay[1]);
    }
  }

  return result;
}
