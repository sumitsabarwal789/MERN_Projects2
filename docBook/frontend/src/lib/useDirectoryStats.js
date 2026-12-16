import { useEffect, useState } from "react";
import axios from "axios";

/** Live size of the hospital directory: { hospitals, regions }, or null while loading or on error. */
export function useDirectoryStats(url) {
  const [states, setStates] = useState(null);
  useEffect(() => {
    let alive = true;
    axios
      .get(`${url}/api/hospitals/states`)
      .then((r) => alive && setStates(Array.isArray(r.data) ? r.data : null))
      .catch(() => alive && setStates(null));
    return () => {
      alive = false;
    };
  }, [url]);
  if (!states?.length) return null;
  return {
    hospitals: states.reduce((n, s) => n + (s.count || 0), 0),
    regions: states.length,
  };
}
