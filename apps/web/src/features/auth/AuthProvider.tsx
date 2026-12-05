import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";

import { apiClient } from "../../shared/http/http-client";
import { startAuthentication } from "@simplewebauthn/browser";

export type AccountType = "SUPER_ADMIN" | "ADMIN" | "TRAINER" | "STUDENT";

export type CurrentMembership = {
  id: string;
  organizationId: string;
  role: "OWNER" | "ADMIN" | "TRAINER" | "RECEPTIONIST" | "STUDENT";
  status: string;
};

export type CurrentPersonProfile = {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  status: string;
};

export type CurrentUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  systemRole: "USER" | "SUPER_ADMIN";
  accountType: AccountType;
  memberships: CurrentMembership[];
  studentProfile: CurrentPersonProfile | null;
  trainerProfile: CurrentPersonProfile | null;
};

type AuthState = {
  status: "anonymous" | "authenticated";
  user: CurrentUser | null;
  login: (email: string, password: string) => Promise<CurrentUser>;
  loginWithPasskey: (email: string) => Promise<CurrentUser>;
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
    return storedUser ? normalizeStoredUser(JSON.parse(storedUser) as Partial<CurrentUser>) : null;
  });

  const persistLogin = useCallback((result: LoginResponse): CurrentUser => {
    window.localStorage.setItem("lifty.accessToken", result.accessToken);
    window.localStorage.setItem("lifty.refreshToken", result.refreshToken);
    window.localStorage.setItem("lifty.user", JSON.stringify(result.user));

    if (result.user.accountType === "STUDENT" && result.user.studentProfile) {
      window.localStorage.setItem("lifty.student.accessToken", result.accessToken);
      window.localStorage.setItem("lifty.student.refreshToken", result.refreshToken);
      window.localStorage.setItem(
        "lifty.student.profile",
        JSON.stringify(result.user.studentProfile)
      );
    }

    setUser(result.user);
    return result.user;
  }, []);
  const login = useCallback(
    async (email: string, password: string) =>
      persistLogin(await apiClient.post<LoginResponse>("/core/auth/login", { email, password })),
    [persistLogin]
  );
  const loginWithPasskey = useCallback(
    async (email: string) => {
      const options = await apiClient.post<
        Parameters<typeof startAuthentication>[0]["optionsJSON"]
      >("/core/auth/passkeys/authenticate/options", { email });
      const response = await startAuthentication({ optionsJSON: options });
      return persistLogin(
        await apiClient.post<LoginResponse>("/core/auth/passkeys/authenticate/verify", {
          email,
          response
        })
      );
    },
    [persistLogin]
  );

  const logout = useCallback(async () => {
    const refreshToken = window.localStorage.getItem("lifty.refreshToken");

    if (refreshToken) {
      await apiClient.post("/core/auth/logout", { refreshToken });
    }

    window.localStorage.removeItem("lifty.accessToken");
    window.localStorage.removeItem("lifty.refreshToken");
    window.localStorage.removeItem("lifty.user");
    window.localStorage.removeItem("lifty.student.accessToken");
    window.localStorage.removeItem("lifty.student.refreshToken");
    window.localStorage.removeItem("lifty.student.profile");
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      status: user ? "authenticated" : "anonymous",
      user,
      login,
      loginWithPasskey,
      logout
    }),
    [login, loginWithPasskey, logout, user]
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

export function getAccountHomePath(user: CurrentUser): string {
  if (user.accountType === "STUDENT") return "/student";
  if (user.accountType === "TRAINER") return "/trainer";
  if (user.accountType === "SUPER_ADMIN") return "/superadmin";

  return "/";
}

function normalizeStoredUser(user: Partial<CurrentUser>): CurrentUser {
  return {
    id: user.id ?? "",
    firstName: user.firstName ?? "Lifty",
    lastName: user.lastName ?? "User",
    email: user.email ?? "",
    status: user.status ?? "ACTIVE",
    systemRole: user.systemRole ?? "USER",
    accountType: user.accountType ?? (user.systemRole === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN"),
    memberships: user.memberships ?? [],
    studentProfile: user.studentProfile ?? null,
    trainerProfile: user.trainerProfile ?? null
  };
}
