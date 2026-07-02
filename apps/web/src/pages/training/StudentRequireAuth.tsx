import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";

export function StudentRequireAuth({ children }: PropsWithChildren): React.ReactElement {
  const auth = useStudentAuth();
  const location = useLocation();

  if (auth.status !== "authenticated") {
    return <Navigate replace state={{ from: location.pathname }} to="/student/login" />;
  }

  return <>{children}</>;
}
