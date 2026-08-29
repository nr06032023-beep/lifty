type KpiCardProps = {
  icon: string;
  trend: string;
  label: string;
  value: string | number;
};

/** Tarjeta KPI estándar del panel (misma estructura en dashboard y secciones). */
export function KpiCard({ icon, trend, label, value }: KpiCardProps): React.ReactElement {
  return (
    <article className="kpi-card">
      <div className="kpi-card__top">
        <span className="kpi-icon material-symbols-outlined">{icon}</span>
        <span className="kpi-trend">{trend}</span>
      </div>
      <div>
        <p className="kpi-label">{label}</p>
        <p className="kpi-value">{value}</p>
      </div>
    </article>
  );
}
