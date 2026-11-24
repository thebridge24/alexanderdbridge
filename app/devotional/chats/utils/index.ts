// Utility function to format a Date object into a time string (e.g., "3:45 PM")
export function formatTime(date: Date) {
    return new Intl.DateTimeFormat("en", {
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}