import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { UserContext } from "../context/contexts";

// Whether the signed-in account is an admin. The server decides; this only shows or hides links.
export function useIsAdmin() {
  const { email, url } = useContext(UserContext);
  const [answer, setAnswer] = useState({ email: null, isAdmin: false });
  useEffect(() => {
    const token = localStorage.getItem("jwtToken");
    if (!email || !token) return;
    let live = true;
    axios
      .get(`${url}/api/admin/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => live && setAnswer({ email, isAdmin: !!data.isAdmin }))
      .catch(() => live && setAnswer({ email, isAdmin: false }));
    return () => {
      live = false;
    };
  }, [email, url]);
  // An answer for a different account (after signing out or switching) doesn't count.
  return !!email && answer.email === email && answer.isAdmin;
}
