/**
 * Centralized Kaam Setu API Client
 * Prevents HTML <!DOCTYPE JSON parse failures, enforces timeouts, and handles session expiration cleanly.
 */

export class ApiClientError extends Error {
  status: number;
  code: string;
  isNetworkError: boolean;
  isAuthError: boolean;

  constructor(
    message: string,
    opts: { status?: number; code?: string; isNetworkError?: boolean; isAuthError?: boolean } = {}
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = opts.status ?? 0;
    this.code = opts.code ?? 'API_ERROR';
    this.isNetworkError = Boolean(opts.isNetworkError);
    this.isAuthError = Boolean(opts.isAuthError);
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  signal?: AbortSignal;
  skipAuth?: boolean;
}

export function getStoredAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return (
    localStorage.getItem('kaamsetu_accessToken') ||
    localStorage.getItem('kaamsetu_customer_token') ||
    null
  );
}

export function getActiveAccountKey(): string {
  if (typeof window === 'undefined') return 'anonymous';
  const role = localStorage.getItem('kaamsetu_role') || 'GUEST';
  const rawUser =
    localStorage.getItem('kaamsetu_user') ||
    localStorage.getItem('kaamsetu_worker_profile') ||
    localStorage.getItem('kaamsetu_customer_profile') ||
    localStorage.getItem('kaamsetu_admin_user');
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser);
      const id = parsed.id || parsed.phone || parsed.email || 'user';
      return `${role}:${id}`;
    } catch {
      return role;
    }
  }
  return role;
}

export async function apiFetch<T = any>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, timeoutMs = 12000, signal, skipAuth = false } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (!skipAuth) {
    const token = getStoredAccessToken();
    if (token && !requestHeaders['Authorization']) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const normalizedPath = path.startsWith('http')
    ? path
    : path.startsWith('/')
      ? path
      : `/${path}`;

  try {
    const response = await fetch(normalizedPath, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
      signal: controller.signal,
    });

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const rawText = await response.text();

    let parsed: any = null;
    if (contentType.includes('application/json')) {
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new ApiClientError('Server returned invalid JSON payload.', {
          status: response.status,
          code: 'INVALID_JSON',
        });
      }
    } else if (rawText.trim().startsWith('<')) {
      throw new ApiClientError(
        response.status >= 500
          ? 'Backend API service is temporarily unavailable.'
          : 'Unexpected HTML response from API proxy.',
        {
          status: response.status || 502,
          code: 'UPSTREAM_HTML_ERROR',
        }
      );
    } else if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { message: rawText };
      }
    }

    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kaamsetu:auth-expired'));
      }
      throw new ApiClientError(
        (parsed && (parsed.error || parsed.message)) || 'Session expired. Please sign in again.',
        { status: 401, code: 'AUTH_EXPIRED', isAuthError: true }
      );
    }

    if (!response.ok) {
      const msg =
        (parsed && typeof parsed.error === 'string' && parsed.error) ||
        (parsed && typeof parsed.message === 'string' && parsed.message) ||
        `Request failed with status ${response.status}`;
      throw new ApiClientError(msg, {
        status: response.status,
        code: (parsed && parsed.code) || `HTTP_${response.status}`,
      });
    }

    return (parsed ?? {}) as T;
  } catch (err: any) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      throw new ApiClientError('Request timed out. Check network connection and retry.', {
        status: 408,
        code: 'TIMEOUT',
        isNetworkError: true,
      });
    }
    throw new ApiClientError('Network connection unavailable. Saved actions can be retried once online.', {
      status: 0,
      code: 'NETWORK_UNREACHABLE',
      isNetworkError: true,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function checkBackendReachable(): Promise<boolean> {
  try {
    const res = await apiFetch<{ status?: string }>('/api/v1/health', {
      timeoutMs: 4000,
      skipAuth: true,
    });
    return res?.status === 'UP';
  } catch {
    return false;
  }
}
