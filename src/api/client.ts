import { clearTokens, loadTokens, saveTokens, type Tokens } from "@/auth/tokens";

// Mobile's own client: same exports as the web's, but it calls voyageurs-be directly with bearer tokens.
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const TIMEOUT_MS = 5000;

type Envelope = { success?: unknown; data?: unknown; error?: unknown };

const request = (path: string, init: RequestInit | undefined, token?: string) => {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
  return fetch(`${BACKEND_URL}/${path}`, { ...init, headers, signal: init?.signal ?? timeout.signal }).finally(() =>
    clearTimeout(timer),
  );
};

/** New tokens for the session, or null once it has ended. Then the saved tokens are dropped. */
const refresh = async ({ refreshToken }: Tokens) => {
  const response = await request("user/refresh", { method: "POST" }, refreshToken);
  const body = (await response.json().catch(() => null)) as Envelope | null;
  if (response.ok && body?.success) {
    const tokens = body.data as Tokens;
    await saveTokens(tokens);
    return tokens;
  }
  if (response.status === 401) await clearTokens();
  return null;
};

/** The backend's `data`, as the signed-in user. A 401 refreshes the session once and retries. */
export const backendJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const tokens = await loadTokens();
  const first = await request(path, init, tokens?.accessToken);
  const refreshed = first.status === 401 && tokens ? await refresh(tokens) : null;
  const response = refreshed ? await request(path, init, refreshed.accessToken) : first;
  const body = (await response.json().catch(() => null)) as Envelope | null;
  if (!response.ok || !body?.success)
    throw new ApiError(response.status, typeof body?.error === "string" ? body.error : `Request failed (${response.status})`);
  // shortcut: trusts our own backend's response shape, like the web's apiJson.
  return body.data as T;
};

/** The shared api/ files call the web's BFF routes (/api/<backend path>); logout is the one renamed route. */
export const apiJson = <T>(path: string, init?: RequestInit) =>
  backendJson<T>(path === "/api/logout" ? "user/logout" : path.replace(/^\/api\//, ""), init);
