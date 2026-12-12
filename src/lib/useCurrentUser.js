import { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import api from "./api";

// Logged-in user from the token. Returns { user, imageBase, loading, reload }.
// Profile page fires "profile-updated" so the header refreshes too.
export default function useCurrentUser() {
  const [user, setUser] = useState(null);
  const [imageBase, setImageBase] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    if (!Cookies.get("user_token")) {
      setUser(null);
      setLoading(false);
      return;
    }
    api
      .post("user/details")
      .then((res) => {
        setUser(res.data.data || null);
        setImageBase(res.data.base_url || "");
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    reload();
    window.addEventListener("profile-updated", reload);
    return () => window.removeEventListener("profile-updated", reload);
  }, [reload]);

  const avatar = user?.profileImage ? `${imageBase}${user.profileImage}` : null;
  return { user, avatar, loading, reload };
}
