import type { ReactNode } from "react";

type TableProps = {
  columns: string[];
  children: ReactNode;
};

export function Table({ columns, children }: TableProps): React.ReactElement {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
