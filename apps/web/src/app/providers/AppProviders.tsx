import type { PropsWithChildren } from "react";

import { AuthProvider } from "../../features/auth/AuthProvider";
import { AppStateProvider } from "../../state/AppStateProvider";
import { ThemeProvider } from "../../theme/ThemeProvider";

export function AppProviders({ children }: PropsWithChildren): React.ReactElement {
  return (
    <ThemeProvider>
      <AppStateProvider>
        <AuthProvider>{children}</AuthProvider>
      </AppStateProvider>
    </ThemeProvider>
  );
}
