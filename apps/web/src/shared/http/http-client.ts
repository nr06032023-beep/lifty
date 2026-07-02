export type HttpClientOptions = {
  baseUrl: string;
  getAccessToken?: () => string | null;
};

type RequestOptions = {
  body?: unknown;
};

export class HttpClient {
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
    const headers = new Headers({ "Content-Type": "application/json" });
    const accessToken = this.options.getAccessToken?.();

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const init: RequestInit = {
      method,
      headers
    };

    if (options.body !== undefined) {
      init.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${this.options.baseUrl}${path}`, init);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return response.json() as Promise<TResponse>;
  }
}

function getApiBaseUrl(): string {
  const configuredApiUrl = import.meta.env.VITE_API_URL as unknown;

  return typeof configuredApiUrl === "string" && configuredApiUrl.length > 0
    ? configuredApiUrl
    : "http://localhost:3000/v1";
}

export const apiClient = new HttpClient({
  baseUrl: getApiBaseUrl(),
  getAccessToken: () => window.localStorage.getItem("lifty.accessToken")
});

export const studentApiClient = new HttpClient({
  baseUrl: getApiBaseUrl(),
  getAccessToken: () => window.localStorage.getItem("lifty.student.accessToken")
});
