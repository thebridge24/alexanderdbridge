import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { renderExplanation } from "../lib/markdown/explanation";
import {
  wrapSelection,
  validateLinkUrl,
  buildLinkMarkdown,
  buildImageBlock,
  explanationStats,
} from "../lib/markdown/editing";

const html = (source: string, options = {}) =>
  renderToStaticMarkup(React.createElement("div", null, renderExplanation(source, options)));

test("blank lines make separate paragraphs and a single newline becomes a line break", () => {
  const out = html("First line\nsecond line\n\nNext paragraph");
  assert.equal((out.match(/<p/g) || []).length, 2);
  assert.match(out, /First line<br\/>second line/);
});

test("links render red and open in a new tab", () => {
  const out = html("Read [the verse](https://example.com/a) today");
  assert.match(out, /<a href="https:\/\/example\.com\/a" target="_blank" rel="noopener noreferrer" class="text-red-500/);
  assert.match(out, />the verse<\/a>/);
});

test("javascript and non-https links are not turned into links", () => {
  const out = html("[click](javascript:alert(1)) and [plain](http://insecure.example)");
  assert.doesNotMatch(out, /<a /);
  assert.match(out, /\[click\]\(javascript:alert\(1\)\)/);
});

test("raw HTML in the text is escaped, never rendered", () => {
  const out = html("<script>alert(1)</script>");
  assert.doesNotMatch(out, /<script>/);
  assert.match(out, /&lt;script&gt;/);
});

test("an image on its own line renders as a figure with its caption", () => {
  const out = html("Before\n\n![The cross](https://cdn.example.com/x.png)\n\nAfter");
  assert.match(out, /<figure/);
  assert.match(out, /<img src="https:\/\/cdn\.example\.com\/x\.png" alt="The cross"/);
  assert.match(out, /<figcaption[^>]*>The cross<\/figcaption>/);
});

test("bold text renders as strong", () => {
  assert.match(html("A **key** word"), /<strong[^>]*>key<\/strong>/);
});

test("the first paragraph gets the drop cap only when asked", () => {
  assert.match(html("Hello", { dropCap: true }), /first-letter/);
  assert.doesNotMatch(html("Hello"), /first-letter/);
});

test("wrapSelection wraps the selected text and keeps it selected", () => {
  const r = wrapSelection("say hello now", 4, 9, "**", "**", "bold");
  assert.equal(r.text, "say **hello** now");
  assert.equal(r.text.slice(r.selectionStart, r.selectionEnd), "hello");
});

test("wrapSelection with no selection inserts the placeholder and selects it", () => {
  const r = wrapSelection("", 0, 0, "**", "**", "bold text");
  assert.equal(r.text, "**bold text**");
  assert.equal(r.text.slice(r.selectionStart, r.selectionEnd), "bold text");
});

test("wrapSelection keeps trailing/leading spaces outside markers (mobile word selection)", () => {
  const r = wrapSelection("say hello now", 4, 10, "**", "**", "bold text");
  assert.equal(r.text, "say **hello** now");
  assert.equal(r.text.slice(r.selectionStart, r.selectionEnd), "hello");
});

test("wrapSelection toggles bold off when already wrapped", () => {
  const unwrappedInner = wrapSelection("say **hello** now", 6, 11, "**", "**", "bold text");
  assert.equal(unwrappedInner.text, "say hello now");
  assert.equal(unwrappedInner.text.slice(unwrappedInner.selectionStart, unwrappedInner.selectionEnd), "hello");

  const unwrappedOuter = wrapSelection("say **hello** now", 4, 13, "**", "**", "bold text");
  assert.equal(unwrappedOuter.text, "say hello now");
  assert.equal(unwrappedOuter.text.slice(unwrappedOuter.selectionStart, unwrappedOuter.selectionEnd), "hello");
});

test("validateLinkUrl accepts https links and explains what is wrong with the rest", () => {
  assert.deepEqual(validateLinkUrl(" https://example.com/page "), { url: "https://example.com/page" });
  assert.ok("error" in validateLinkUrl(""));
  assert.ok("error" in validateLinkUrl("example.com"));
  assert.ok("error" in validateLinkUrl("javascript:alert(1)"));
  assert.ok("error" in validateLinkUrl("https://has space.com"));
  assert.ok("error" in validateLinkUrl("https://localhost"));
});

test("buildLinkMarkdown escapes brackets in the label", () => {
  assert.equal(buildLinkMarkdown("read [this]", "https://a.com"), "[read this](https://a.com)");
  assert.equal(buildLinkMarkdown("   ", "https://a.com"), "[link](https://a.com)");
});

test("buildImageBlock puts the image in its own paragraph and points at the caption", () => {
  const b = buildImageBlock("https://cdn.example.com/i.jpg", "Sunrise");
  assert.ok(b.markdown.startsWith("\n\n!["));
  assert.ok(b.markdown.endsWith(")\n\n"));
  assert.equal(b.markdown.slice(b.captionOffset, b.captionOffset + b.captionLength), "Sunrise");
});

test("explanationStats counts paragraphs and words", () => {
  assert.deepEqual(explanationStats("One two\n\nthree"), { paragraphs: 2, words: 3 });
  assert.deepEqual(explanationStats("   "), { paragraphs: 0, words: 0 });
});
