export function Alert({
  children,
  tone = "info"
}: {
  children: string;
  tone?: "info" | "success" | "error";
}) {
  return <p className={`alert ${tone}`}>{children}</p>;
}
