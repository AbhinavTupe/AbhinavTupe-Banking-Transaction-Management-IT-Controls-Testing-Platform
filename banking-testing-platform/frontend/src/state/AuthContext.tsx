import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { User } from "../types";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    full_name: string;
    email: string;
    password: string;
    role: "CUSTOMER" | "ADMIN";
  }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("banking_token"));
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        setUser(null);
        return;
      }
      try {
        const response = await api.get<User>("/api/auth/me");
        setUser(response.data);
      } catch {
        localStorage.removeItem("banking_token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    void loadUser();
  }, [token]);

  async function login(email: string, password: string) {
    const response = await api.post<{ access_token: string }>("/api/auth/login", {
      email,
      password,
    });
    localStorage.setItem("banking_token", response.data.access_token);
    setToken(response.data.access_token);
  }

  async function register(payload: {
    full_name: string;
    email: string;
    password: string;
    role: "CUSTOMER" | "ADMIN";
  }) {
    await api.post("/api/auth/register", payload);
    await login(payload.email, payload.password);
  }

  async function logout() {
    try {
      await api.post("/api/auth/logout");
    } finally {
      localStorage.removeItem("banking_token");
      setToken(null);
      setUser(null);
    }
  }

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
