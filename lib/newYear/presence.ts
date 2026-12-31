/** Someone counts as watching until this long after their last check-in. */
export const PRESENCE_TTL_MS = 45_000;
export const HEARTBEAT_MS = 15_000;
const FACES = 5;

export interface Viewer {
  name: string | null;
  avatarUrl: string | null;
  seenAt: number;
}

export interface Audience {
  count: number;
  faces: { name: string; avatarUrl: string | null }[];
}

/** Drops people who have left, then counts the rest and picks signed-in faces to show. */
export function summarize(viewers: Map<string, Viewer>, now: number): Audience {
  for (const [id, viewer] of viewers) {
    if (now - viewer.seenAt > PRESENCE_TTL_MS) viewers.delete(id);
  }

  const faces = [...viewers.values()]
    .filter((viewer) => viewer.name)
    .sort((a, b) => Number(Boolean(b.avatarUrl)) - Number(Boolean(a.avatarUrl)))
    .slice(0, FACES)
    .map((viewer) => ({ name: viewer.name as string, avatarUrl: viewer.avatarUrl }));

  return { count: viewers.size, faces };
}
