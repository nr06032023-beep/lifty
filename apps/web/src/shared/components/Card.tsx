import type { ReactNode } from "react";

export function Card({ children }: { children: ReactNode }): React.ReactElement {
  return <section className="card">{children}</section>;
}
