import type { PropsWithChildren } from "react";

export function ThemeProvider({ children }: PropsWithChildren): React.ReactElement {
  return <div data-theme="lifty">{children}</div>;
}
