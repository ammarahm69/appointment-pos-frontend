import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../services/api";
import type { User } from "../types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, clinicSlug?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!localStorage.getItem("clinic_access_token")) {
        setLoading(false);
        return;
      }
      try {
        const response = await api.get<{ user: User }>("/auth/me");
        setUser(response.data.user);
      } catch {
        localStorage.removeItem("clinic_access_token");
        localStorage.removeItem("clinic_refresh_token");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    login: async (email, password, clinicSlug) => {
      const { data } = await api.post("/auth/login", { email, password, ...(clinicSlug ? { clinicSlug } : {}) });
      localStorage.setItem("clinic_access_token", data.accessToken);
      localStorage.setItem("clinic_refresh_token", data.refreshToken);
      setUser(data.user);
    },
    logout: async () => {
      try { await api.post("/auth/logout"); } finally {
        localStorage.removeItem("clinic_access_token");
        localStorage.removeItem("clinic_refresh_token");
        setUser(null);
      }
    }
  }), [loading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
