"use client";

import { useEffect, useState } from "react";
import { HEARTBEAT_MS, type Audience } from "@/lib/newYear/presence";
import { getSessionId } from "@/lib/session";
import { getAuthSessionToken } from "@/lib/supabase/client";

/** Faces and a live count of the people on this page right now. */
export function LiveAudience() {
  const [audience, setAudience] = useState<Audience | null>(null);

  useEffect(() => {
    let active = true;
    const checkIn = async () => {
      const token = await getAuthSessionToken();
      const response = await fetch("/api/new-year/presence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ deviceId: getSessionId() }),
      }).catch(() => null);
      if (response?.ok && active) setAudience(await response.json());
    };

    checkIn();
    const timer = setInterval(checkIn, HEARTBEAT_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  if (!audience) return null;

  const others = audience.count - audience.faces.length;

  return (
    <div className="flex flex-col items-center gap-2">
      {audience.faces.length > 0 && (
        <div className="flex items-center">
          {audience.faces.map((face, i) => (
            <span
              key={i}
              title={face.name}
              className="-ml-2 grid size-9 place-items-center overflow-hidden rounded-full border-2 border-amber-200 bg-red-600 text-xs font-bold first:ml-0"
            >
              {face.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- avatars come from many hosts
                <img src={face.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
              ) : (
                face.name.charAt(0).toUpperCase()
              )}
            </span>
          ))}
          {others > 0 && (
            <span className="ml-2 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur-xl text-xs font-bold">
              +{others.toLocaleString()} {others === 1 ? "other" : "others"}
            </span>
          )}
        </div>
      )}
      <p className="flex items-center gap-2 text-xs text-neutral-300">
        <span className="size-2 rounded-full bg-red-500 motion-safe:animate-pulse" />
        {audience.count === 1
          ? "You're here first. Invite someone to count down with you"
          : `${audience.count.toLocaleString()} people watching live with you`}
      </p>
    </div>
  );
}
