import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";

import { useAuth } from "../auth/AuthProvider";
import { studentApiClient } from "../../shared/http/http-client";

export type StudentSession = {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  status: string;
};

type StudentAuthState = {
  status: "anonymous" | "authenticated";
  student: StudentSession | null;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

type StudentLoginResponse = {
  accessToken: string;
  refreshToken: string;
  student: StudentSession;
};

const StudentAuthContext = createContext<StudentAuthState | null>(null);

export function StudentAuthProvider({ children }: PropsWithChildren): React.ReactElement {
  const mainAuth = useAuth();
  const [student, setStudent] = useState<StudentSession | null>(() => {
    const storedStudent = window.localStorage.getItem("lifty.student.profile");
    return storedStudent ? (JSON.parse(storedStudent) as StudentSession) : null;
  });
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    window.localStorage.getItem("lifty.student.accessToken")
  );

  useEffect(() => {
    if (mainAuth.user?.accountType !== "STUDENT" || !mainAuth.user.studentProfile) return;

    const mainAccessToken = window.localStorage.getItem("lifty.accessToken");
    const mainRefreshToken = window.localStorage.getItem("lifty.refreshToken");

    if (!mainAccessToken) return;

    window.localStorage.setItem("lifty.student.accessToken", mainAccessToken);
    if (mainRefreshToken) {
      window.localStorage.setItem("lifty.student.refreshToken", mainRefreshToken);
    }
    window.localStorage.setItem(
      "lifty.student.profile",
      JSON.stringify(mainAuth.user.studentProfile)
    );
    setAccessToken(mainAccessToken);
    setStudent(mainAuth.user.studentProfile);
  }, [mainAuth.user]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await studentApiClient.post<StudentLoginResponse>("/core/auth/student-login", {
      email,
      password
    });

    window.localStorage.setItem("lifty.student.accessToken", result.accessToken);
    window.localStorage.setItem("lifty.student.refreshToken", result.refreshToken);
    window.localStorage.setItem("lifty.student.profile", JSON.stringify(result.student));
    setAccessToken(result.accessToken);
    setStudent(result.student);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = window.localStorage.getItem("lifty.student.refreshToken");

    if (refreshToken) {
      await studentApiClient.post("/core/auth/logout", { refreshToken }).catch(() => undefined);
    }

    window.localStorage.removeItem("lifty.student.accessToken");
    window.localStorage.removeItem("lifty.student.refreshToken");
    window.localStorage.removeItem("lifty.student.profile");
    setAccessToken(null);
    setStudent(null);

    if (mainAuth.user?.accountType === "STUDENT") {
      await mainAuth.logout();
    }
  }, [mainAuth]);

  const value = useMemo<StudentAuthState>(
    () => ({
      status: student && accessToken ? "authenticated" : "anonymous",
      student,
      accessToken,
      login,
      logout
    }),
    [accessToken, login, logout, student]
  );

  return <StudentAuthContext.Provider value={value}>{children}</StudentAuthContext.Provider>;
}

export function useStudentAuth(): StudentAuthState {
  const context = useContext(StudentAuthContext);

  if (!context) {
    throw new Error("useStudentAuth must be used within StudentAuthProvider.");
  }

  return context;
}
