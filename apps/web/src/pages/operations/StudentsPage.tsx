import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import { Badge } from "../../shared/components/Badge";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Student } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

type PagedStudents = { data: Student[]; total: number; page: number; limit: number };

export function StudentsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!organization) return;
    const params = new URLSearchParams({ organizationId: organization.id });
    if (query) params.set("search", query);
    if (status) params.set("status", status);
    void apiClient
      .get<PagedStudents>(`/operations/students?${params.toString()}`)
      .then((result) => {
        setStudents(result.data);
        setTotal(result.total);
      });
  }, [organization, query, status]);

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    await apiClient.post("/operations/students", {
      organizationId: organization.id,
      firstName: getFormString(form, "firstName"),
      lastName: getFormString(form, "lastName"),
      email: getFormString(form, "email"),
      phone: getFormString(form, "phone"),
      status: getFormString(form, "status")
    });
    event.currentTarget.reset();
    setQuery((value) => `${value}`);
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Base activa</p>
        <div className="page-header">
          <div>
            <h1>Alumnos</h1>
            <p className="section-copy">
              Busqueda rapida, estado de actividad y alta operativa para recepcion y administracion.
            </p>
          </div>
          <div className="action-row">
            <input
              placeholder="Buscar"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">Todos</option>
              <option value="ACTIVE">Activos</option>
              <option value="SUSPENDED">Suspendidos</option>
              <option value="DROPPED">Baja</option>
            </select>
          </div>
        </div>
      </div>
      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">groups</span>
            <span className="kpi-trend">Directorio</span>
          </div>
          <div>
            <p className="kpi-label">Total alumnos</p>
            <p className="kpi-value">{total}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">check_circle</span>
            <span className="kpi-trend">Activo</span>
          </div>
          <div>
            <p className="kpi-label">Activos</p>
            <p className="kpi-value">
              {students.filter((student) => student.status === "ACTIVE").length}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">pause_circle</span>
            <span className="kpi-trend">Riesgo</span>
          </div>
          <div>
            <p className="kpi-label">Suspendidos</p>
            <p className="kpi-value">
              {students.filter((student) => student.status === "SUSPENDED").length}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">bolt</span>
            <span className="kpi-trend">Baja</span>
          </div>
          <div>
            <p className="kpi-label">Bajas</p>
            <p className="kpi-value">
              {students.filter((student) => student.status === "DROPPED").length}
            </p>
          </div>
        </article>
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <div className="segmented">
            <button className={!status ? "active" : ""} onClick={() => setStatus("")} type="button">
              Todos
            </button>
            <button
              className={status === "ACTIVE" ? "active" : ""}
              onClick={() => setStatus("ACTIVE")}
              type="button"
            >
              Activos
            </button>
            <button
              className={status === "SUSPENDED" ? "active" : ""}
              onClick={() => setStatus("SUSPENDED")}
              type="button"
            >
              Suspendidos
            </button>
          </div>
        </div>
        <Table columns={["Alumno", "Email", "Telefono", "Estado"]}>
          {students.map((student) => (
            <tr key={student.id}>
              <td>
                <div className="member-cell">
                  <span className="avatar">
                    {student.firstName.at(0)}
                    {student.lastName.at(0)}
                  </span>
                  <strong>
                    {student.firstName} {student.lastName}
                  </strong>
                </div>
              </td>
              <td>{student.email ?? "-"}</td>
              <td>{student.phone ?? "-"}</td>
              <td>
                <Badge>{student.status}</Badge>
              </td>
            </tr>
          ))}
        </Table>
      </section>

      <details className="quick-form">
        <summary>Alta express de alumno</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Nombre" name="firstName" required />
          <Input label="Apellido" name="lastName" required />
          <Input label="Email" name="email" />
          <Input label="Telefono" name="phone" />
          <Select
            label="Estado"
            name="status"
            defaultValue="ACTIVE"
            options={[
              { label: "Activo", value: "ACTIVE" },
              { label: "Suspendido", value: "SUSPENDED" },
              { label: "Baja", value: "DROPPED" }
            ]}
          />
          <div className="form-actions">
            <button type="submit">Crear alumno</button>
          </div>
        </form>
      </details>
    </section>
  );
}
