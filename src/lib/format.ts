import { MONTHS } from "./constants";

/** "February 2025", or "Feb 2025" when short; falls back to the year. */
export function joinedLabel(year: number | null | undefined, month: number | null | undefined, short = false) {
  if (!year) return "";
  if (!month) return String(year);
  const m = MONTHS[month - 1];
  return `${short ? m.slice(0, 3) : m} ${year}`;
}
