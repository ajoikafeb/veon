"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { post } from "@/lib/api";

interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  role: "CUSTOMER" | "WORKER" | "OWNER";
  identityTier: string | null;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (code: string) => Promise<void>;
  devLogin: (email: string) => Promise<void>;
  logout: () => void;
  connectWallet: (walletAddress: string, signature: string) => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_TOKEN_KEY = "token";
const STORAGE_USER_KEY = "user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
      const storedUser = localStorage.getItem(STORAGE_USER_KEY);
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const persistAuth = useCallback((tok: string, u: User) => {
    localStorage.setItem(STORAGE_TOKEN_KEY, tok);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(u));
    setToken(tok);
    setUser(u);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(
    async (code: string) => {
      const res = await post<{ accessToken: string; user: User }>(
        "/auth/google",
        { code }
      );
      persistAuth(res.accessToken, res.user);
    },
    [persistAuth]
  );

  const devLogin = useCallback(
    async (email: string) => {
      const res = await post<{ accessToken: string; user: User }>(
        "/auth/dev-login",
        { email }
      );
      persistAuth(res.accessToken, res.user);
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    clearAuth();
    window.location.href = "/login";
  }, [clearAuth]);

  const connectWallet = useCallback(
    async (walletAddress: string, signature: string) => {
      const res = await post<{ user: User }>("/auth/connect-wallet", {
        walletAddress,
        signature,
      });
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(res.user));
      setUser(res.user);
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        devLogin,
        logout,
        connectWallet,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export type { User, AuthContextValue };
