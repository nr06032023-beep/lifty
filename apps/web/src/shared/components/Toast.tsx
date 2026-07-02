export function Toast({ message }: { message: string | null }): React.ReactElement | null {
  return message ? <div className="toast">{message}</div> : null;
}
