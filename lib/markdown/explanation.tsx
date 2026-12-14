import React from "react";

/**
 * Renders a devotional explanation written in a small Markdown subset:
 *  - blank line        -> new paragraph
 *  - single line break -> line break inside a paragraph
 *  - [text](https://…) -> red link (opens in a new tab)
 *  - **bold**          -> bold
 *  - ![alt](https://…) on its own line -> image
 * Builds React elements only, so no raw HTML is ever injected.
 */

const IMAGE_LINE = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/;
const INLINE = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))|(\*\*([^*]+)\*\*)/g;

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  INLINE.lastIndex = 0;

  while ((match = INLINE.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${i++}`;
    if (match[1]) {
      nodes.push(
        <a
          key={key}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-red-500 underline underline-offset-4 font-medium break-all"
        >
          {match[2]}
        </a>,
      );
    } else {
      nodes.push(
        <strong key={key} className="font-bold text-white">
          {match[5]}
        </strong>,
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Splits the text into paragraphs and images, and renders each. */
export function renderExplanation(source: string, options: { dropCap?: boolean } = {}): React.ReactNode[] {
  const blocks = source
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    const image = block.match(IMAGE_LINE);
    if (image) {
      return (
        <figure key={`b-${index}`} className="my-6 space-y-2">
          <img
            src={image[2]}
            alt={image[1]}
            loading="lazy"
            className="w-full rounded-2xl border border-neutral-800 object-cover"
          />
          {image[1] && <figcaption className="text-xs text-neutral-500 text-center">{image[1]}</figcaption>}
        </figure>
      );
    }

    const lines = block.split("\n");
    const content: React.ReactNode[] = [];
    lines.forEach((line, lineIndex) => {
      if (lineIndex > 0) content.push(<br key={`br-${index}-${lineIndex}`} />);
      content.push(...renderInline(line, `i-${index}-${lineIndex}`));
    });

    const dropCap = options.dropCap && index === 0;
    return (
      <p
        key={`b-${index}`}
        className={dropCap ? "first-letter:text-4xl first-letter:font-bold first-letter:text-white" : undefined}
      >
        {content}
      </p>
    );
  });
}
