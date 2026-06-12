export const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function ageInDays(createdAt: Date | string): number {
  const ms =
    typeof createdAt === "string"
      ? new Date(createdAt).getTime()
      : createdAt.getTime();
  return Math.max(0, Math.floor((Date.now() - ms) / 86_400_000));
}

export function formatAge(days: number, opts?: { suffix?: "old" }): string {
  const tail = opts?.suffix === "old" ? " old" : "";
  if (days === 0) return "Today";
  if (days === 1) return `1 day${tail}`;
  return `${days} days${tail}`;
}

export function formatTotal(cents: number | null, currency: string): string {
  if (cents === null) return "Not set";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
