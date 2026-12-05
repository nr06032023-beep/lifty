export function EmptyState({
  title,
  description
}: {
  title: string;
  description?: string;
}): React.ReactElement {
  return (
    <div className="empty-state">
      <p>{title}</p>
      {description ? <p className="section-copy">{description}</p> : null}
    </div>
  );
}
