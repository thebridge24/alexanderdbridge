const CHAT_LIST_SEGMENTS = new Set(["direct", "groups"]);

/** True on a single conversation page (/devotional/chats/<id>), where the bottom nav must stay hidden. */
export function isChatRoomPath(pathname: string): boolean {
  const [, section, area, segment, ...rest] = pathname.split("/");
  return (
    section === "devotional" &&
    area === "chats" &&
    Boolean(segment) &&
    rest.length === 0 &&
    !CHAT_LIST_SEGMENTS.has(segment)
  );
}
