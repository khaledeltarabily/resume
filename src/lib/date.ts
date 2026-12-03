import type { YearMonth } from "@/types/resume";

const monthFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function toDate(value: YearMonth): Date {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year!, month! - 1));
}

/** The year part of a `YYYY-MM` date. */
export function yearOf(value: YearMonth): number {
  return Number(value.split("-")[0]);
}

/**
 * Editorial year range: "2023 — now", "2021 — 22", or "2020" when a range
 * starts and ends in the same year.
 */
export function formatYearRange(start: number, end?: number): string {
  if (end === undefined) return `${start} — now`;
  if (end === start) return String(start);
  const sameCentury = Math.floor(start / 100) === Math.floor(end / 100);
  return `${start} — ${sameCentury ? String(end).slice(-2) : end}`;
}

/** "01", "02", … — the numbering used for sections, plates and figures. */
export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** "Mar 2023 — Present" */
export function formatPeriod(start: YearMonth, end?: YearMonth): string {
  const from = monthFormatter.format(toDate(start));
  const to = end ? monthFormatter.format(toDate(end)) : "Present";
  return `${from} — ${to}`;
}

/** "2 yrs 3 mos" — inclusive of both the start and end month. */
export function formatDuration(
  start: YearMonth,
  end?: YearMonth,
  now: Date = new Date(),
): string {
  const from = toDate(start);
  const to = end ? toDate(end) : now;
  const totalMonths =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - from.getUTCMonth()) +
    1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [
    years > 0 && `${years} yr${years > 1 ? "s" : ""}`,
    months > 0 && `${months} mo${months > 1 ? "s" : ""}`,
  ].filter(Boolean);

  return parts.join(" ") || "1 mo";
}
