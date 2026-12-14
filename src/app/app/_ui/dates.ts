// Dates of Silver Rain OS. All days are Tashkent days (UTC+05:00, no daylight saving).
export const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
export const MONTHS_TITLE = MONTHS.map((m) => m[0].toUpperCase() + m.slice(1));
export const WEEKDAYS = ["dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba", "yakshanba"];
export const WD_SHORT = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

const utc = (day: string) => new Date(`${day}T12:00:00Z`);

export function shiftDay(day: string, delta: number) {
  const d = utc(day);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}
/** 0 = Monday … 6 = Sunday */
export function weekdayIndex(day: string) {
  return (utc(day).getUTCDay() + 6) % 7;
}
export function mondayOf(day: string) {
  return shiftDay(day, -weekdayIndex(day));
}
export function dayLabel(day: string) {
  const d = utc(day);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${WEEKDAYS[weekdayIndex(day)]}`;
}
export function shortDay(day: string) {
  const d = utc(day);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
}
/** Tashkent day (YYYY-MM-DD) of a timestamp. */
export function tashkentDay(iso: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date(iso));
}
/** Minutes since 00:00 Tashkent. */
export function tashkentMinutes(iso: string) {
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit", hour12: false })
    .format(new Date(iso)).split(":").map(Number);
  return (h % 24) * 60 + m;
}
/** Weeks (Monday first) covering the month of `day`, as YYYY-MM-DD. */
export function monthGrid(day: string) {
  const first = `${day.slice(0, 7)}-01`;
  const start = mondayOf(first);
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, i) => shiftDay(start, w * 7 + i)));
}
export function shiftMonth(day: string, delta: number) {
  const d = utc(`${day.slice(0, 7)}-01`);
  d.setUTCMonth(d.getUTCMonth() + delta);
  return d.toISOString().slice(0, 10);
}
export function durationLabel(min: number) {
  const h = Math.floor(min / 60), m = min % 60;
  return [h ? `${h} soat` : "", m ? `${m} daq.` : ""].filter(Boolean).join(" ") || "0 daq.";
}
