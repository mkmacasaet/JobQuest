export const PH_TIMEZONE = "Asia/Manila";

const phDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: PH_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Format a Date (or timestamp) as YYYY-MM-DD in Philippine Standard Time (Asia/Manila, UTC+8).
 */
export function toPhDateIso(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = phDateFormatter.formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function getPhTodayIso() {
  return toPhDateIso(new Date());
}

export function addDaysPhIso(days) {
  return toPhDateIso(Date.now() + days * 86400000);
}
