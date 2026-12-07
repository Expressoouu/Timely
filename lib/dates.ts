// YYYY-MM-DD in local time (toISOString is UTC and can be a day off).
export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The days in `day`'s week of its month: weeks are 1–7, 8–14, 15–21, 22–28 and 29 to the month's end. */
export function weekOf(day: Date) {
  const [y, m] = [day.getFullYear(), day.getMonth()];
  const first = day.getDate() - ((day.getDate() - 1) % 7);
  const last = Math.min(first + 6, new Date(y, m + 1, 0).getDate());
  return Array.from({ length: last - first + 1 }, (_, i) => new Date(y, m, first + i));
}
