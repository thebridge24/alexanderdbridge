import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDevotionalText, isFullDevotionalFormat } from "../app/types/parseDevotionalText";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { renderExplanation } from "../lib/markdown/explanation";

const SAMPLE = `**Day 348: What Did Man Lose?**

**Topic:** What Did Man Lose?
**Text:** Genesis 3:1-24

**Memory Verse (KJV):**
"For all have sinned, and come short of the glory of God;"
**Romans 3:23**

**Explanation:**
Man lost his **fellowship** with God in the garden.

Text messages cannot restore what was lost, only grace can.

**Needed Steps:**
1. **Admit** your need for grace.
2. Receive the gift of salvation.
3. Walk daily in fellowship.

**Prayer Points:**
- Thank God for restoring us.
- Help me walk in fellowship today.
`;

test("a pasted devotional is recognised as the full format", () => {
  assert.equal(isFullDevotionalFormat(SAMPLE), true);
  assert.equal(isFullDevotionalFormat("Just a title"), false);
});

test("day, topic, scripture reference and memory verse are filled in", () => {
  const p = parseDevotionalText(SAMPLE);
  assert.equal(p.dayNumber, "348");
  assert.equal(p.topic, "What Did Man Lose?");
  assert.equal(p.text, "Genesis 3:1-24");
  assert.equal(p.memoryVerse?.reference, "Romans 3:23");
  assert.match(p.memoryVerse?.verse ?? "", /^For all have sinned/);
});

test("the explanation stays Markdown: paragraphs split by a blank line, bold kept, no HTML", () => {
  const p = parseDevotionalText(SAMPLE);
  assert.ok(p.explanation);
  assert.doesNotMatch(p.explanation!, /<\/?(p|strong)>/);
  assert.match(p.explanation!, /\*\*fellowship\*\*/);
  assert.equal(p.explanation!.split("\n\n").length, 2);
});

test("a sentence that merely starts with the word Text is not read as the Text header", () => {
  const p = parseDevotionalText(SAMPLE);
  assert.equal(p.text, "Genesis 3:1-24");
  assert.match(p.explanation!, /Text messages cannot restore/);
});

test("the parsed explanation shows as formatted text on the page, with no literal tags", () => {
  const p = parseDevotionalText(SAMPLE);
  const html = renderToStaticMarkup(React.createElement("div", null, renderExplanation(p.explanation!)));
  assert.doesNotMatch(html, /&lt;p&gt;|&lt;strong&gt;/);
  assert.match(html, /<strong[^>]*>fellowship<\/strong>/);
  assert.equal((html.match(/<p/g) || []).length, 2);
});

test("needed steps and prayer points are plain text items without numbering or bold markers", () => {
  const p = parseDevotionalText(SAMPLE);
  assert.deepEqual(p.neededSteps, [
    "Admit your need for grace.",
    "Receive the gift of salvation.",
    "Walk daily in fellowship.",
  ]);
  assert.deepEqual(p.prayerPoints, ["Thank God for restoring us.", "Help me walk in fellowship today."]);
  for (const item of [...(p.neededSteps ?? []), ...(p.prayerPoints ?? [])]) {
    assert.doesNotMatch(item, /<|\*\*/);
  }
});

test("the topic falls back to the Day line when there is no Topic header", () => {
  const p = parseDevotionalText("**Day 12: Walking in Light**\n\n**Explanation:**\nSome words here for the body of this devotional text.");
  assert.equal(p.topic, "Walking in Light");
  assert.equal(p.dayNumber, "12");
});
