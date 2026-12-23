import type { AuthUser, Role, UserStatus } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const SESSION_TOKEN_KEY = "blood_donation_session_token";
const JWT_TOKEN_KEY = "blood_donation_jwt";
const LEGACY_TOKEN_KEY = "blood_donation_token";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiUrl() {
  return API_URL;
}

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Ignore storage write failures in locked-down browsers.
  }
}

export function getSessionToken(): string | null {
  return readStorage(SESSION_TOKEN_KEY) || readStorage(LEGACY_TOKEN_KEY);
}

export function getJwtToken(): string | null {
  return readStorage(JWT_TOKEN_KEY);
}

export function getAuthToken(): string | null {
  return getJwtToken() || getSessionToken();
}

export function setSessionToken(token: string | null) {
  writeStorage(SESSION_TOKEN_KEY, token);
}

export function setJwtToken(token: string | null) {
  writeStorage(JWT_TOKEN_KEY, token);
}

function clearAuthTokens() {
  writeStorage(SESSION_TOKEN_KEY, null);
  writeStorage(JWT_TOKEN_KEY, null);
  writeStorage(LEGACY_TOKEN_KEY, null);
}

async function refreshJwt(): Promise<string | null> {
  const sessionToken = getSessionToken();
  if (!sessionToken) return null;
  try {
    const response = await fetch(`${API_URL}/api/auth/token`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    if (!response.ok) return null;
    const data = (await response.json().catch(() => null)) as { token?: string } | null;
    if (!data?.token) return null;
    setJwtToken(data.token);
    return data.token;
  } catch {
    return null;
  }
}

async function requestWithToken(path: string, options: RequestInit, token: string | null) {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  return fetch(url, { ...options, headers });
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getAuthToken();
  let response = await requestWithToken(path, options, token);

  if (response.status === 401 && getJwtToken() && getSessionToken()) {
    const refreshed = await refreshJwt();
    if (refreshed) {
      response = await requestWithToken(path, options, refreshed);
    }
  }

  return response;
}

export async function apiJson<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await apiFetch(path, options);
  } catch {
    throw new ApiError("Could not reach the server. Please check your connection and try again.", 0);
  }

  const data = (await response.json().catch(() => null)) as
    | (Record<string, unknown> & { message?: string; error?: { message?: string } })
    | null;

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error?.message ||
      (response.status === 401 ? "Your session has expired. Please login again." : "Request failed");
    throw new ApiError(message, response.status);
  }

  return (data ?? {}) as T;
}

function normalizeUser(raw: Record<string, unknown>): AuthUser {
  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    avatar: String(raw.avatar || raw.image || ""),
    bloodGroup: String(raw.bloodGroup ?? ""),
    district: String(raw.district ?? ""),
    upazila: String(raw.upazila ?? ""),
    role: (raw.role as Role) || "donor",
    status: (raw.status as UserStatus) || "active",
  };
}

async function storeSessionAndJwt(sessionToken: string) {
  setSessionToken(sessionToken);
  writeStorage(LEGACY_TOKEN_KEY, null);
  await refreshJwt();
}

async function authenticate(
  path: string,
  payload: Record<string, unknown>,
  fallbackError: string
): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the server. Please check your connection and try again.");
  }

  const data = (await response.json().catch(() => null)) as
    | (Record<string, unknown> & { message?: string; error?: { message?: string } })
    | null;

  if (!response.ok) {
    throw new Error(data?.message || data?.error?.message || fallbackError);
  }

  const headerToken = response.headers.get("set-auth-token");
  const sessionToken =
    (typeof data?.token === "string" && data.token) || headerToken || getSessionToken();
  if (sessionToken) await storeSessionAndJwt(sessionToken);

  return data ?? {};
}

export async function signUp(payload: Record<string, unknown>) {
  return authenticate("/api/auth/sign-up/email", payload, "Sign up failed");
}

export async function signIn(email: string, password: string) {
  return authenticate("/api/auth/sign-in/email", { email, password }, "Invalid email or password");
}

export async function getSession(): Promise<AuthUser | null> {
  const sessionToken = getSessionToken();
  if (!sessionToken) return null;

  try {
    const response = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    if (response.status === 401 || response.status === 403) {
      clearAuthTokens();
      return null;
    }
    if (!response.ok) return null;

    const data = (await response.json().catch(() => null)) as { user?: Record<string, unknown> } | null;
    if (!data?.user) {
      clearAuthTokens();
      return null;
    }

    const user = normalizeUser(data.user);
    if (user.status === "blocked") {
      clearAuthTokens();
      return null;
    }

    if (!getJwtToken()) await refreshJwt();
    return user;
  } catch {
    return null;
  }
}

export async function signOut() {
  const sessionToken = getSessionToken();
  try {
    if (sessionToken) {
      await fetch(`${API_URL}/api/auth/sign-out`, {
        method: "POST",
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
    }
  } catch {
    // Clearing local credentials is still enough to sign out this device.
  }
  clearAuthTokens();
}
