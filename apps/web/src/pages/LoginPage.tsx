import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getAccountHomePath, useAuth } from "../features/auth/AuthProvider";
import { getFormString } from "../shared/forms/form-data";

export function LoginPage(): React.ReactElement {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (auth.user) {
      void navigate(getAccountHomePath(auth.user), { replace: true });
    }
  }, [auth.user, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      setError(null);
      setLoading(true);
      const user = await auth.login(getFormString(form, "email"), getFormString(form, "password"));
      const from = getRedirectPath(location.state, getAccountHomePath(user));
      void navigate(user.accountType === "STUDENT" ? "/student" : from, { replace: true });
    } catch {
      setError("No pudimos iniciar sesión con esos datos.");
    } finally {
      setLoading(false);
    }
  }
  async function handlePasskey(): Promise<void> {
    if (!email) {
      setError("Ingresa tu email para usar una passkey.");
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const user = await auth.loginWithPasskey(email);
      void navigate(getAccountHomePath(user), { replace: true });
    } catch {
      setError("No pudimos validar la passkey en este dispositivo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100dvh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column"
      }}
    >
      {/* Background Layer */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            background: "linear-gradient(to top, var(--color-bg), transparent, rgba(0,0,0,0.6))"
          }}
        ></div>
        <div className="vignette" style={{ position: "absolute", inset: 0, zIndex: 10 }}></div>
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB00JatknnwY9FV2W9QxYYkljuPMlQ0UPgjFZIepPhePgf6O3xr9UD3qc9CSNci-wWQhscRHLcNQUq8vsGEDUXMjpeAMy_61BpnLZx9SnM0dXpclNf9CoGjBS9_WsW0V552yb-0i84jvvB7AVrR1Gi7e9dttX8xbjx0ER6lsbKfgrmT2Kj---AszsqwZSUK_axavu815lqf5Nnlr2rGBxY9neASBgUhMUhjnOwezES7_RxiuvnvGnrFxQ')",
            transition: "transform 1s ease"
          }}
        ></div>
      </div>

      {/* Content Wrapper */}
      <main
        style={{
          position: "relative",
          zIndex: 20,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "48px 16px",
          boxSizing: "border-box"
        }}
      >
        {/* Top Branding Section */}
        <header
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "var(--color-brand)",
              borderRadius: "16px",
              boxShadow: "0 0 20px rgba(230,255,0,0.4)"
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ color: "#1a1e00", fontSize: "40px" }}
            >
              fitness_center
            </span>
          </div>
          <h1 style={{ fontSize: "3rem", color: "#ffffff", margin: 0, letterSpacing: "-0.04em" }}>
            Lifty
          </h1>
        </header>

        {/* Central Messaging */}
        <section style={{ textAlign: "center", margin: "32px auto auto", maxWidth: "280px" }}>
          <h2
            style={{ fontSize: "1.75rem", color: "#ffffff", margin: 0, letterSpacing: "-0.02em" }}
          >
            Acceso Premium
          </h2>
          <p style={{ color: "var(--color-muted)", fontSize: "0.95rem", margin: "8px 0 0" }}>
            Eleva tu gimnasio al siguiente nivel.
          </p>
        </section>

        {/* Login Form Container */}
        <section style={{ width: "100%", maxWidth: "380px", margin: "32px auto 0" }}>
          <form
            className="glass-container"
            style={{
              borderRadius: "32px",
              padding: "32px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "20px"
            }}
            onSubmit={(event) => void handleSubmit(event)}
          >
            {error ? (
              <p
                style={{
                  backgroundColor: "rgba(255, 107, 74, 0.12)",
                  border: "1px solid rgba(255,107,74,0.3)",
                  color: "var(--color-danger)",
                  padding: "12px",
                  borderRadius: "12px",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  margin: 0
                }}
              >
                {error}
              </p>
            ) : null}

            <label
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "var(--color-muted)"
              }}
            >
              Email
              <input
                autoComplete="email"
                className="neon-glow"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@email.com"
                required
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  color: "#ffffff",
                  outline: "none",
                  fontSize: "1rem",
                  boxSizing: "border-box"
                }}
                type="email"
              />
            </label>
            <label
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "var(--color-muted)"
              }}
            >
              Contraseña
              <input
                autoComplete="current-password"
                className="neon-glow"
                name="password"
                placeholder="••••••••"
                required
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  color: "#ffffff",
                  outline: "none",
                  fontSize: "1rem",
                  boxSizing: "border-box"
                }}
                type="password"
              />
            </label>

            <div style={{ textAlign: "right", marginTop: "-8px" }}>
              <Link
                to="/recover-password"
                style={{ color: "var(--color-muted)", fontSize: "0.8rem", textDecoration: "none" }}
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <button
              className="btn-premium"
              disabled={loading}
              style={{ width: "100%", padding: "16px" }}
              type="submit"
            >
              {loading ? "Ingresando..." : "Iniciar sesión"}
            </button>
            <button
              className="passkey-login-button"
              disabled={loading}
              type="button"
              onClick={() => void handlePasskey()}
            >
              <span className="material-symbols-outlined">fingerprint</span>Entrar con Face ID,
              Touch ID o huella
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

function getRedirectPath(state: unknown, fallback: string): string {
  if (!state || typeof state !== "object" || !("from" in state)) return fallback;

  const from = (state as { from?: unknown }).from;
  return typeof from === "string" ? from : fallback;
}
