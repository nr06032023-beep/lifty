// ─── Error types ────────────────────────────────────────────────────────────

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export class UnauthorizedError extends HttpError {
  constructor(body?: unknown) {
    super(401, "Unauthorized.", body);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends HttpError {
  constructor(body?: unknown) {
    super(403, "Forbidden.", body);
    this.name = "ForbiddenError";
  }
}

export class ServerError extends HttpError {
  constructor(status: number, body?: unknown) {
    super(status, `Server error (${status}).`, body);
    this.name = "ServerError";
  }
}

export class ValidationError extends HttpError {
  constructor(body?: unknown) {
    super(422, "Validation failed.", body);
    this.name = "ValidationError";
  }
}

// ─── Types ──────────────────────────────────────────────────────────────────

export type HttpClientOptions = {
  baseUrl: string;
  getAccessToken?: () => string | null;
  getRefreshToken?: () => string | null;
  onTokensRefreshed?: (accessToken: string, refreshToken: string) => void;
  onAuthFailure?: () => void;
};

type RequestOptions = {
  body?: unknown;
};

type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
};

// ─── HttpClient ──────────────────────────────────────────────────────────────

export class HttpClient {
  /**
   * Promise compartida entre requests concurrentes que necesiten refresh.
   * Evita llamar al endpoint de refresh múltiples veces en paralelo.
   */
  private refreshPromise: Promise<RefreshResponse | null> | null = null;

  constructor(private readonly options: HttpClientOptions) {}

  getBaseUrl(): string {
    return this.options.baseUrl;
  }

  get<TResponse>(path: string): Promise<TResponse> {
    return this.request<TResponse>("GET", path);
  }

  post<TResponse>(path: string, body?: unknown): Promise<TResponse> {
    return this.request<TResponse>("POST", path, { body });
  }

  patch<TResponse>(path: string, body?: unknown): Promise<TResponse> {
    return this.request<TResponse>("PATCH", path, { body });
  }

  delete<TResponse>(path: string): Promise<TResponse> {
    return this.request<TResponse>("DELETE", path);
  }

  private async request<TResponse>(
    method: string,
    path: string,
    options: RequestOptions = {}
  ): Promise<TResponse> {
    const response = await this.rawRequest(method, path, options);

    // Token expirado → intentar refresh silencioso y reintentar.
    if (response.status === 401 && this.options.getRefreshToken) {
      const refreshed = await this.attemptRefresh();
      if (refreshed) {
        const retried = await this.rawRequest(method, path, options);
        return this.parseResponse<TResponse>(retried);
      }
      // Refresh fallido → sesión terminada.
      this.options.onAuthFailure?.();
      throw new UnauthorizedError();
    }

    return this.parseResponse<TResponse>(response);
  }

  private async rawRequest(
    method: string,
    path: string,
    options: RequestOptions = {}
  ): Promise<Response> {
    const headers = new Headers({ "Content-Type": "application/json" });
    const accessToken = this.options.getAccessToken?.();

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const init: RequestInit = { method, headers };

    if (options.body !== undefined) {
      init.body = JSON.stringify(options.body);
    }

    return fetch(`${this.options.baseUrl}${path}`, init);
  }

  private async parseResponse<TResponse>(response: Response): Promise<TResponse> {
    if (response.ok) {
      return response.json() as Promise<TResponse>;
    }

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = undefined;
    }

    switch (response.status) {
      case 401:
        throw new UnauthorizedError(body);
      case 403:
        throw new ForbiddenError(body);
      case 400:
      case 422:
        throw new ValidationError(body);
      default:
        if (response.status >= 500) {
          throw new ServerError(response.status, body);
        }
        throw new HttpError(
          response.status,
          `Request failed with status ${response.status}.`,
          body
        );
    }
  }

  /**
   * Refresca el access token usando el refresh token.
   * Serializa múltiples llamadas concurrentes en una sola request al backend.
   */
  private attemptRefresh(): Promise<RefreshResponse | null> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.doRefresh().finally(() => {
      this.refreshPromise = null;
    });

    return this.refreshPromise;
  }

  private async doRefresh(): Promise<RefreshResponse | null> {
    const refreshToken = this.options.getRefreshToken?.();
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${this.options.baseUrl}/core/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken })
      });

      if (!response.ok) return null;

      const data = (await response.json()) as RefreshResponse;
      this.options.onTokensRefreshed?.(data.accessToken, data.refreshToken);
      return data;
    } catch {
      return null;
    }
  }
}

// ─── Singleton instances ─────────────────────────────────────────────────────

function getApiBaseUrl(): string {
  const configuredApiUrl = import.meta.env.VITE_API_URL as unknown;

  return typeof configuredApiUrl === "string" && configuredApiUrl.length > 0
    ? configuredApiUrl
    : "http://localhost:3000/v1";
}

/**
 * Limpia TODAS las claves de sesion (staff + alumno) en localStorage.
 *
 * Por que las dos: un alumno que entra por /login (login unico) termina con
 * su sesion espejada en ambos juegos de claves ("lifty.*" y
 * "lifty.student.*", ver StudentAuthProvider). El refresh token es de un
 * solo uso: el backend revoca la sesion vieja al refrescar (ver
 * AuthService.refresh). Si cada HttpClient solo borraba "su" mitad al fallar,
 * la mitad que quedaba viva hacia que LoginPage redirigiera al usuario de
 * vuelta a /student con tokens ya invalidos, generando un loop de reload
 * (login -> /student -> 401 -> login -> ...). Limpiar todo en cualquiera de
 * los dos casos corta el loop: el fallo termina en un logout real.
 */
function clearAllAuthStorage(): void {
  window.localStorage.removeItem("lifty.accessToken");
  window.localStorage.removeItem("lifty.refreshToken");
  window.localStorage.removeItem("lifty.user");
  window.localStorage.removeItem("lifty.student.accessToken");
  window.localStorage.removeItem("lifty.student.refreshToken");
  window.localStorage.removeItem("lifty.student.profile");
}

/**
 * Cliente HTTP principal para usuarios admin/owner/trainer.
 * Refresca el access token automáticamente al recibir un 401.
 * Si el refresh también falla, redirige al login.
 */
export const apiClient = new HttpClient({
  baseUrl: getApiBaseUrl(),
  getAccessToken: () => window.localStorage.getItem("lifty.accessToken"),
  getRefreshToken: () => window.localStorage.getItem("lifty.refreshToken"),
  onTokensRefreshed: (accessToken, refreshToken) => {
    window.localStorage.setItem("lifty.accessToken", accessToken);
    window.localStorage.setItem("lifty.refreshToken", refreshToken);
  },
  onAuthFailure: () => {
    clearAllAuthStorage();
    window.location.href = "/login";
  }
});

/**
 * Cliente HTTP separado para el portal del alumno (PWA).
 * Usa sus propios tokens almacenados bajo el prefijo "lifty.student.*".
 */
export const studentApiClient = new HttpClient({
  baseUrl: getApiBaseUrl(),
  getAccessToken: () => window.localStorage.getItem("lifty.student.accessToken"),
  getRefreshToken: () => window.localStorage.getItem("lifty.student.refreshToken"),
  onTokensRefreshed: (accessToken, refreshToken) => {
    window.localStorage.setItem("lifty.student.accessToken", accessToken);
    window.localStorage.setItem("lifty.student.refreshToken", refreshToken);
  },
  onAuthFailure: () => {
    clearAllAuthStorage();
    window.location.href = "/login";
  }
});
