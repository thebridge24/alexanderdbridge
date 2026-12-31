"use client";

import { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { signInWithGoogle } from "@/lib/utils/auth";

/** Google refuses to sign in inside the browsers built into these apps. */
const IN_APP_BROWSER = /(tiktok|musical_ly|bytedance|instagram|fbav|fban|snapchat)/i;

/** Invites guests to sign in so their wishes carry their name. Hidden once signed in. */
export function GoogleJoin() {
  const [isGuest, setIsGuest] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    // Fires once with the stored session, then on every sign-in or sign-out
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setIsGuest(!session));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isGuest) return null;

  const join = async () => {
    if (IN_APP_BROWSER.test(navigator.userAgent)) {
      setNotice("To sign in, tap the menu and choose Open in browser");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (supabase) await signInWithGoogle(supabase, "/new-year");
  };

  return (
    <div className="mb-3 text-center">
      <button
        type="button"
        onClick={join}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-sm font-bold text-black shadow-[0_0_24px_rgba(253,230,138,0.45)]"
      >
        <FcGoogle size={20} />
        Continue with Google to show your name
      </button>
      {notice && <p role="status" className="mt-2 text-xs font-semibold text-amber-200">{notice}</p>}
    </div>
  );
}
