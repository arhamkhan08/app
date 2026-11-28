const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (process.env.NODE_ENV === "production" && !configuredApiUrl) {
  throw new Error("NEXT_PUBLIC_API_URL must be configured for production.");
}

export const API_URL = (
  configuredApiUrl ?? "http://localhost:4000/api"
).replace(/\/+$/, "");

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("decision_studio_token");
}

export function setAccessToken(token: string) {
  window.localStorage.setItem("decision_studio_token", token);
}

export function clearAccessToken() {
  window.localStorage.removeItem("decision_studio_token");
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      body?.message && typeof body.message === "string"
        ? body.message
        : "The request could not be completed.";
    throw new Error(message);
  }
  return body as T;
}
