import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function Input({ label, ...props }: InputProps): React.ReactElement {
  return (
    <label>
      {label}
      <input {...props} />
    </label>
  );
}
