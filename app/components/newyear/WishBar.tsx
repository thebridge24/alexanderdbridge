"use client";

import { useState, type FormEvent } from "react";
import { FiSend, FiShare2 } from "react-icons/fi";
import { NEW_YEAR } from "@/lib/newYear/countdown";
import { WISH_MAX_LENGTH } from "@/lib/newYear/wishes";

const QUICK_WISHES = [`Happy New Year! 🎉`, "God bless you 🙏", `${NEW_YEAR} is my year ✨`];

/** The words friends see above the link when this page is shared. */
const SHARE_TEXT = "What the Clock ⏰ with me as we crossover to 2027 in God's presence 🥰🥰";

/** Opens the phone's share sheet, or copies the text and link where there is none. */
async function sharePage(): Promise<string | null> {
  const url = `${window.location.origin}/new-year`;
  if (navigator.share) {
    await navigator.share({ text: SHARE_TEXT, url }).catch(() => {});
    return null;
  }
  await navigator.clipboard.writeText(`${SHARE_TEXT}\n${url}`);
  return "Message copied";
}

export function WishBar({ onSend }: { onSend: (body: string) => Promise<string | null> }) {
  const [text, setText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const send = async (body: string) => {
    if (!body.trim() || sending) return;
    setSending(true);
    const error = await onSend(body);
    setSending(false);
    setNotice(error);
    if (!error) setText("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(text);
  };

  return (
    <div className="w-full">
      {notice && <p role="status" className="mb-2 text-center text-xs font-semibold text-amber-200">{notice}</p>}

      <div className="mb-2 flex gap-2 overflow-x-auto">
        {QUICK_WISHES.map((wish) => (
          <button
            key={wish}
            type="button"
            onClick={() => send(wish)}
            className="shrink-0 cursor-pointer rounded-full border border-white/10 bg-white/10 px-3 py-1.5 backdrop-blur-xl text-xs font-semibold"
          >
            {wish}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={WISH_MAX_LENGTH}
          aria-label="Your wish"
          placeholder="Send a New Year wish..."
          className="h-12 min-w-0 flex-1 rounded-full border border-white/10 bg-white/10 px-4 shadow-lg shadow-black/40 backdrop-blur-xl text-base text-white outline-none backdrop-blur-md placeholder:text-neutral-400 focus:border-amber-200"
        />
        <button type="submit" disabled={!text.trim() || sending} aria-label="Send wish" className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-red-600 disabled:opacity-50">
          <FiSend size={18} />
        </button>
        <button type="button" onClick={async () => setNotice(await sharePage())} aria-label="Share this page" className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15">
          <FiShare2 size={18} />
        </button>
      </form>
    </div>
  );
}
