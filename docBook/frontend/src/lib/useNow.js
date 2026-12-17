import { useEffect, useState } from "react";

// The current time, refreshed every `everyMs`, so time-based UI (like a join button
// that opens at the start of a slot) updates without a reload.
export function useNow(everyMs = 30_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return now;
}
