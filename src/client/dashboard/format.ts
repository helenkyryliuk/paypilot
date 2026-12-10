// Money and date helpers for the dashboard. Like the analytics API, dates are
// whole days in New Zealand time and amounts are in cents.
import type { DateRange } from "../../api/analytics.api.ts";

const TIME_ZONE = "Pacific/Auckland";

// "en-US" writes New Zealand dollars as "NZ$120.00", like the landing page.
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "NZD",
});

const wholeMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "NZD",
  // Both are set: older browsers reject fewer than the usual two decimals
  // unless the minimum is lowered too.
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const compactMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "NZD",
  notation: "compact",
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

// 12000 cents becomes "NZ$120.00".
export function formatMoney(cents: number): string {
  return money.format(cents / 100);
}

// 58800 cents becomes "NZ$588", for short lists where cents add clutter.
export function formatWholeMoney(cents: number): string {
  return wholeMoney.format(cents / 100);
}

// 125000 cents becomes "NZ$1.3K", short enough for a chart axis.
export function formatCompactMoney(cents: number): string {
  return compactMoney.format(cents / 100);
}

// "2026-12-08" becomes "8 Dec" (or "Tue, 8 Dec"). The date has no time of
// day, so it's read and written as UTC to keep the same day everywhere.
export function formatDay(date: string, withWeekday = false): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-NZ", {
    timeZone: "UTC",
    weekday: withWeekday ? "short" : undefined,
    day: "numeric",
    month: "short",
  });
}

// "2026-12-08T09:37:00+13:00" becomes "8 Dec, 9:37 am" in NZ time.
export function formatDateTime(isoDateTime: string): string {
  return new Date(isoDateTime).toLocaleString("en-NZ", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Today's date in New Zealand, such as "2026-12-10". The Swedish ("sv-SE")
// format happens to be YYYY-MM-DD.
function todayInNewZealand(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: TIME_ZONE });
}

// addDays("2026-12-10", -6) is "2026-12-04".
function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);

  return result.toISOString().slice(0, 10);
}

// The last `days` days up to and including today, and the same number of
// days just before them, to compare with.
export function periodRanges(days: number): {
  current: DateRange;
  previous: DateRange;
} {
  const to = todayInNewZealand();
  const from = addDays(to, -(days - 1));

  return {
    current: { from, to },
    previous: { from: addDays(from, -days), to: addDays(from, -1) },
  };
}

// Change from previous to current in percent, or null when the previous
// period had nothing to compare with.
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return null;
  }

  return ((current - previous) / previous) * 100;
}
