import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { ExplanationEditor } from "../app/admin/components/ExplanationEditor";

const render = (value: string) =>
  renderToStaticMarkup(
    React.createElement(ExplanationEditor, {
      value,
      onChange: () => {},
      onUploadImage: async () => "https://cdn.example.com/x.png",
    }),
  );

test("the editor shows Bold, Link and Image buttons and the keyboard hint", () => {
  const out = render("");
  assert.match(out, />B</);
  assert.match(out, />Link</);
  assert.match(out, />Image</);
  assert.match(out, /Ctrl\/⌘\+B bold/);
});

test("the preview shows the saved explanation as formatted text", () => {
  const out = render("Read [the verse](https://example.com/a)\n\nSecond paragraph");
  assert.match(out, /aria-label="Preview"/);
  assert.match(out, /<a href="https:\/\/example\.com\/a"[^>]*text-red-500/);
  assert.match(out, /2 paragraphs · 5 words/);
});

test("an empty explanation shows the preview placeholder and zero counts", () => {
  const out = render("");
  assert.match(out, /The preview appears here as you write\./);
  assert.match(out, /0 paragraphs · 0 words/);
});
