import { useEffect, useState } from "react";
import { fetchMe, clearSession, isAuthenticated } from "../services/auth";

type User = { id: string; name: string; email: string; createdAt?: string };

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        if (!isAuthenticated()) {
          setUser(null);
          return;
        }
        const me = await fetchMe();
        setUser(me.user);
      } catch {
        // token invalid/expired -> clear session
        clearSession();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  return { user, loading };
}
