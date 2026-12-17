// When a video consultation may take place: on the booked date, within the booked
// time slot. Hospitals are in India, so dates and slots are read as India Standard
// Time whatever the server's own time zone.

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const TIME = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi;

// "9AM-12PM" or "10:30AM-1PM" -> minutes after midnight for the start and the end.
export function parseSlot(time) {
  const found = [...String(time || "").matchAll(TIME)].map(([, h, m, half]) => {
    const hour = (Number(h) % 12) + (half.toUpperCase() === "PM" ? 12 : 0);
    return hour * 60 + Number(m || 0);
  });
  if (found.length !== 2 || found[1] <= found[0]) return null;
  return { start: found[0], end: found[1] };
}

// The exact start and end of a booking's slot, or null when the date or slot can't be read.
export function consultWindow(date, time) {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || ""));
  const slot = parseSlot(time);
  if (!day || !slot) return null;
  const midnightIST = Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3])) - IST_OFFSET_MS;
  return {
    startsAt: new Date(midnightIST + slot.start * 60_000),
    endsAt: new Date(midnightIST + slot.end * 60_000),
  };
}

// "early", "open", "ended", or "unknown" when the booking has no readable date and slot.
export function consultStatus(date, time, now = new Date()) {
  const w = consultWindow(date, time);
  if (!w) return "unknown";
  if (now < w.startsAt) return "early";
  if (now >= w.endsAt) return "ended";
  return "open";
}

export function formatIST(when) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(when);
}
