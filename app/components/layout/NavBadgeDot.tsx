/** Small red dot attached to the top-right corner of a nav icon. */
export function NavBadgeDot() {
  return (
    <span
      aria-label="New"
      className="absolute -right-1.5 -top-1 z-10 size-3 rounded-full bg-red-500 shadow-[0_0_0_1.5px_rgba(0,0,0,0.9)]"
    />
  );
}
