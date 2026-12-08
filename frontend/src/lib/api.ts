const DEFAULT_API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')
    ? ''
    : 'http://127.0.0.1:8000')
).replace(/\/$/, '');

const TOKEN_KEY = 'skillproof_token';
const API_URL_OVERRIDE_KEY = 'skillproof_api_url';

export function getApiBaseUrl(): string {
  const override = localStorage.getItem(API_URL_OVERRIDE_KEY);
  return (override && override.trim() ? override.trim() : DEFAULT_API_BASE).replace(/\/$/, '');
}

export function setApiBaseUrlOverride(url: string | null): void {
  if (url && url.trim()) {
    localStorage.setItem(API_URL_OVERRIDE_KEY, url.trim().replace(/\/$/, ''));
  } else {
    localStorage.removeItem(API_URL_OVERRIDE_KEY);
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const base = getApiBaseUrl();
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Backend API unreachable at ${base}. Start FastAPI locally or set a hosted backend URL in Model Lab / Auth.`
    );
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = err.detail || err.message || message;
    } catch {
      // keep default message
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}
