import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";

import { apiClient } from "../../shared/http/http-client";

export type CurrentUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
};

type AuthState = {
  status: "anonymous" | "authenticated";
  user: CurrentUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: CurrentUser;
};

export const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: PropsWithChildren): React.ReactElement {
  const [user, setUser] = useState<CurrentUser | null>(() => {
    const storedUser = window.localStorage.getItem("lifty.user");
    return storedUser ? (JSON.parse(storedUser) as CurrentUser) : null;
  });

  const login = useCallback(async (email: string, password: string) => {
    const result = await apiClient.post<LoginResponse>("/core/auth/login", { email, password });

    window.localStorage.setItem("lifty.accessToken", result.accessToken);
    window.localStorage.setItem("lifty.refreshToken", result.refreshToken);
    window.localStorage.setItem("lifty.user", JSON.stringify(result.user));
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = window.localStorage.getItem("lifty.refreshToken");

    if (refreshToken) {
      await apiClient.post("/core/auth/logout", { refreshToken });
    }

    window.localStorage.removeItem("lifty.accessToken");
    window.localStorage.removeItem("lifty.refreshToken");
    window.localStorage.removeItem("lifty.user");
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      status: user ? "authenticated" : "anonymous",
      user,
      login,
      logout
    }),
    [login, logout, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
