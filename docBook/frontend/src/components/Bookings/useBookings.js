import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { UserContext } from "../../context/contexts";

// Loads the signed-in user's bookings. Results are tagged with the request they
// belong to, so loading is derived instead of being set inside the effect.
export function useBookings() {
  const { url } = useContext(UserContext);
  const token = localStorage.getItem("jwtToken");
  const [reloadCount, setReloadCount] = useState(0);
  const key = JSON.stringify([url, token, reloadCount]);
  const [result, setResult] = useState({ key: null, bookings: [], error: "" });

  useEffect(() => {
    if (!token) return;
    let alive = true;
    axios
      .get(`${url}/api/bookings`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => alive && setResult({ key, bookings: r.data?.bookings ?? [], error: "" }))
      .catch((err) => {
        if (!alive) return;
        setResult({
          key,
          bookings: [],
          error:
            err.response?.status === 401
              ? "Your session has expired. Sign in again to see your bookings."
              : "Couldn't load your bookings. Check your connection and try again.",
        });
      });
    return () => {
      alive = false;
    };
  }, [url, token, key]);

  const current = result.key === key;
  return {
    isSignedIn: !!token,
    loading: !!token && !current,
    bookings: current ? result.bookings : [],
    error: current ? result.error : "",
    reload: () => setReloadCount((c) => c + 1),
  };
}

// Upcoming: confirmed and today or later, soonest first. Past: everything else, newest first.
export function splitBookings(bookings, today) {
  const upcoming = [];
  const past = [];
  for (const b of bookings) {
    if (b.status !== "cancelled" && b.date && b.date >= today) upcoming.push(b);
    else past.push(b);
  }
  upcoming.sort((a, b) => a.date.localeCompare(b.date));
  past.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || "").localeCompare(a.createdAt || ""));
  return { upcoming, past };
}
