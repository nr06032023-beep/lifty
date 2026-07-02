import type { ReactNode } from "react";

type TooltipProps = {
  label: string;
  children: ReactNode;
};

export function Tooltip({ label, children }: TooltipProps): React.ReactElement {
  return (
    <span className="tooltip" data-tooltip={label}>
      {children}
    </span>
  );
}
