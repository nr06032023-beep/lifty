import { Link } from "react-router-dom";
import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { startRegistration } from "@simplewebauthn/browser";
import { studentApiClient } from "../../shared/http/http-client";
import { useState } from "react";

export function StudentSettingsPage(): React.ReactElement {
  const auth = useStudentAuth();
  const [passkeyStatus, setPasskeyStatus] = useState("Configurar");
  async function registerPasskey(): Promise<void> {
    try {
      setPasskeyStatus("Esperando...");
      const options = await studentApiClient.post<
        Parameters<typeof startRegistration>[0]["optionsJSON"]
      >("/core/auth/passkeys/register/options", {});
      const response = await startRegistration({ optionsJSON: options });
      await studentApiClient.post("/core/auth/passkeys/register/verify", {
        response,
        name: "Dispositivo personal"
      });
      setPasskeyStatus("Activada");
    } catch {
      setPasskeyStatus("Reintentar");
    }
  }
  return (
    <section className="student-portal-page">
      <div className="student-page-title">
        <div>
          <p className="section-kicker">Cuenta</p>
          <h1>Ajustes</h1>
        </div>
      </div>
      <section className="settings-list glass-panel">
        <div>
          <span className="material-symbols-outlined">person</span>
          <p>
            <strong>
              {auth.student?.firstName} {auth.student?.lastName}
            </strong>
            <small>{auth.student?.email}</small>
          </p>
        </div>
        <Link to="/student/nutrition">
          <span className="material-symbols-outlined">restaurant</span>
          <p>
            <strong>Nutricion</strong>
            <small>Plan y registro diario</small>
          </p>
          <span className="material-symbols-outlined">chevron_right</span>
        </Link>
        <Link to="/student/goals">
          <span className="material-symbols-outlined">flag</span>
          <p>
            <strong>Objetivos y entrenador</strong>
            <small>Metas, comentarios y seguimiento</small>
          </p>
          <span className="material-symbols-outlined">chevron_right</span>
        </Link>
        <button type="button" onClick={() => void registerPasskey()}>
          <span className="material-symbols-outlined">fingerprint</span>
          <p>
            <strong>Passkey</strong>
            <small>Face ID, Touch ID o huella</small>
          </p>
          <b>{passkeyStatus}</b>
        </button>
        <button type="button" onClick={() => void auth.logout()}>
          <span className="material-symbols-outlined">logout</span>
          <p>
            <strong>Cerrar sesion</strong>
            <small>Salir de este dispositivo</small>
          </p>
        </button>
      </section>
    </section>
  );
}
