import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "./AuthProvider";

export function RequireAuth({ children }: PropsWithChildren): React.ReactElement {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === "anonymous") {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />;
  }

  return <>{children}</>;
}
