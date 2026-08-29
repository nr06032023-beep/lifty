import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { Input } from "../../shared/components/Input";
import { KpiCard } from "../../shared/components/KpiCard";
import { MemberCell } from "../../shared/components/MemberCell";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Student } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

type StudentRow = Student & { hasAccess?: boolean };
type PagedStudents = { data: StudentRow[]; total: number; page: number; limit: number };

export function StudentsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [withAccess, setWithAccess] = useState(false);
  const [formError, setFormError] = useState("");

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
    const email = getFormString(form, "email");
    const password = getFormString(form, "accessPassword");
    setFormError("");
    if (withAccess && !email) {
      setFormError("Para crear acceso al portal el alumno necesita un email.");
      return;
    }
    try {
      await apiClient.post("/operations/students", {
        organizationId: organization.id,
        firstName: getFormString(form, "firstName"),
        lastName: getFormString(form, "lastName"),
        email: email || undefined,
        phone: getFormString(form, "phone") || undefined,
        status: getFormString(form, "status"),
        ...(withAccess ? { createAccess: true, accessPassword: password } : {})
      });
      event.currentTarget.reset();
      setWithAccess(false);
      setQuery((value) => `${value}`);
    } catch {
      setFormError(
        "No se pudo crear el alumno. Si activaste el acceso, verifica que el email no este en uso y la contrasena tenga 8+ caracteres."
      );
    }
  }

  async function removeStudent(student: StudentRow): Promise<void> {
    if (!organization) return;
    if (
      !window.confirm(
        `Dar de baja a ${student.firstName} ${student.lastName}? Queda archivado, no se borra su historial.`
      )
    ) {
      return;
    }
    await apiClient.delete(`/operations/students/${student.id}?organizationId=${organization.id}`);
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
              El centro del sistema: entra al perfil de cada alumno para ver su rutina, sesiones,
              progreso, nutricion y evaluaciones.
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
        <KpiCard icon="groups" trend="Directorio" label="Total alumnos" value={total} />
        <KpiCard
          icon="check_circle"
          trend="Activo"
          label="Activos"
          value={students.filter((student) => student.status === "ACTIVE").length}
        />
        <KpiCard
          icon="pause_circle"
          trend="Riesgo"
          label="Suspendidos"
          value={students.filter((student) => student.status === "SUSPENDED").length}
        />
        <KpiCard
          icon="smartphone"
          trend="Portal"
          label="Con acceso al portal"
          value={students.filter((student) => student.hasAccess).length}
        />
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
        <Table columns={["Alumno", "Email", "Telefono", "Portal", "Estado", ""]}>
          {students.map((student) => (
            <tr key={student.id}>
              <td>
                <Link to={`/students/${student.id}`}>
                  <MemberCell firstName={student.firstName} lastName={student.lastName} />
                </Link>
              </td>
              <td>{student.email ?? "-"}</td>
              <td>{student.phone ?? "-"}</td>
              <td>{student.hasAccess ? <Badge>Con acceso</Badge> : <Badge>Sin acceso</Badge>}</td>
              <td>
                <Badge>{student.status}</Badge>
              </td>
              <td>
                <div className="subtle-actions">
                  <Link className="button-link secondary" to={`/students/${student.id}`}>
                    Ver perfil
                  </Link>
                  <button type="button" onClick={() => void removeStudent(student)}>
                    Dar de baja
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </section>

      <details className="quick-form">
        <summary>Alta de alumno</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Nombre" name="firstName" required />
          <Input label="Apellido" name="lastName" required />
          <Input label="Email" name="email" type="email" required={withAccess} />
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
          <label>
            <input
              checked={withAccess}
              onChange={(event) => setWithAccess(event.target.checked)}
              type="checkbox"
            />{" "}
            Crear acceso al portal del alumno
          </label>
          {withAccess ? (
            <Input
              label="Contrasena del portal (minimo 8 caracteres)"
              name="accessPassword"
              minLength={8}
              required
            />
          ) : null}
          {formError ? <p className="section-copy">{formError}</p> : null}
          <div className="form-actions">
            <button type="submit">Crear alumno</button>
          </div>
        </form>
      </details>
    </section>
  );
}
