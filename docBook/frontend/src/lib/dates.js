// Dates as YYYY-MM-DD in the user's own time zone (toISOString would use UTC,
// which is the previous day in India before 5:30 AM).
export function localISODate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// "2026-12-18" -> Date at local midnight.
export function parseISODate(value) {
  const [y, m, d] = String(value).split("-").map(Number);
  return new Date(y, m - 1, d);
}
