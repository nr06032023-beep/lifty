import { createContext, useMemo } from "react";
import type { PropsWithChildren } from "react";

type AppState = {
  appName: string;
};

export const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: PropsWithChildren): React.ReactElement {
  const value = useMemo<AppState>(() => ({ appName: "Lifty" }), []);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}
