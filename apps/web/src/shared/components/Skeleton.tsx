export function Skeleton({ label = "Cargando contenido" }: { label?: string }): React.ReactElement {
  return <div aria-label={label} className="skeleton" role="status" />;
}
