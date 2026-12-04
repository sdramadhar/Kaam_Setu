/**
 * Centralized Kaam Setu API Client
 * Prevents HTML <!DOCTYPE JSON parse failures, enforces timeouts, and handles session expiration cleanly.
 */

export class ApiClientError extends Error {
  status: number;
  code: string;
  isNetworkError: boolean;
  isAuthError: boolean;
  fieldErrors: Record<string, string>;
  details?: unknown;

  constructor(
    message: string,
    opts: {
      status?: number;
      code?: string;
      isNetworkError?: boolean;
      isAuthError?: boolean;
      fieldErrors?: Record<string, string>;
      details?: unknown;
    } = {}
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = opts.status ?? 0;
    this.code = opts.code ?? 'API_ERROR';
    this.isNetworkError = Boolean(opts.isNetworkError);
    this.isAuthError = Boolean(opts.isAuthError);
    this.fieldErrors = opts.fieldErrors ?? {};
    this.details = opts.details;
  }
}

function collectZodFormatMessages(node: unknown, fieldErrors: Record<string, string>, path = ''): string[] {
  if (!node || typeof node !== 'object') return [];
  const obj = node as Record<string, unknown>;
  const messages: string[] = [];

  if (Array.isArray(obj._errors)) {
    for (const item of obj._errors) {
      if (typeof item === 'string' && item.trim()) {
        const clean = item.trim();
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = clean;
        }
        messages.push(path ? `${path}: ${clean}` : clean);
      }
    }
  }

  for (const [key, val] of Object.entries(obj)) {
    if (key === '_errors') continue;
    if (val && typeof val === 'object') {
      const nextPath = path ? `${path}.${key}` : key;
      messages.push(...collectZodFormatMessages(val, fieldErrors, nextPath));
    }
  }
  return messages;
}

export function extractApiErrorDetails(
  payload: unknown,
  status?: number
): { message: string; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};

  const statusFallback = (code?: number): string => {
    switch (code) {
      case 400:
      case 422:
        return 'Please check the highlighted form details and try again.';
      case 401:
        return 'Verification failed or session expired. Please try again.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'The requested record could not be found.';
      case 409:
        return 'This request conflicts with an existing record.';
      case 429:
        return 'Too many attempts. Please wait a moment before retrying.';
      case 502:
      case 503:
      case 504:
        return 'Backend service is temporarily unavailable. Please retry shortly.';
      default:
        return code && code >= 500
          ? 'Unexpected server error occurred. Please retry in a moment.'
          : 'Unable to complete the request. Please verify your inputs and retry.';
    }
  };

  if (typeof payload === 'string' && payload.trim()) {
    const trimmed = payload.trim();
    if (!trimmed.startsWith('<') && trimmed !== '[object Object]') {
      return { message: trimmed, fieldErrors };
    }
    return { message: statusFallback(status), fieldErrors };
  }

  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;

    // Explicit fieldErrors map if provided by API
    if (obj.fieldErrors && typeof obj.fieldErrors === 'object' && !Array.isArray(obj.fieldErrors)) {
      for (const [field, val] of Object.entries(obj.fieldErrors as Record<string, unknown>)) {
        if (Array.isArray(val) && typeof val[0] === 'string') {
          fieldErrors[field] = val[0];
        } else if (typeof val === 'string' && val.trim()) {
          fieldErrors[field] = val.trim();
        }
      }
    }

    // String error / message takes priority once validated non-object
    if (typeof obj.error === 'string' && obj.error.trim() && obj.error !== '[object Object]') {
      return { message: obj.error.trim(), fieldErrors };
    }

    // Structured error object (e.g., Zod .format() returned under `error`)
    if (obj.error && typeof obj.error === 'object') {
      const errObj = obj.error as Record<string, unknown>;
      if (typeof errObj.message === 'string' && errObj.message.trim()) {
        return { message: errObj.message.trim(), fieldErrors };
      }
      const nestedMsgs = collectZodFormatMessages(obj.error, fieldErrors);
      if (nestedMsgs.length > 0) {
        return { message: nestedMsgs[0], fieldErrors };
      }
    }

    // Array of validation errors / issues
    const arr = Array.isArray(obj.errors) ? obj.errors : Array.isArray(obj.issues) ? obj.issues : null;
    if (arr && arr.length > 0) {
      const collected: string[] = [];
      for (const entry of arr) {
        if (typeof entry === 'string' && entry.trim()) {
          collected.push(entry.trim());
        } else if (entry && typeof entry === 'object') {
          const item = entry as Record<string, unknown>;
          const msg = typeof item.message === 'string' ? item.message.trim() : '';
          const field = Array.isArray(item.path) && item.path.length > 0 ? String(item.path[0]) : typeof item.field === 'string' ? item.field : '';
          if (msg) {
            if (field && !fieldErrors[field]) fieldErrors[field] = msg;
            collected.push(field ? `${field}: ${msg}` : msg);
          }
        }
      }
      if (collected.length > 0) {
        return { message: collected[0], fieldErrors };
      }
    }

    if (typeof obj.message === 'string' && obj.message.trim() && obj.message !== '[object Object]') {
      return { message: obj.message.trim(), fieldErrors };
    }

    // Bare Zod format object passed directly
    const bareMsgs = collectZodFormatMessages(obj, fieldErrors);
    if (bareMsgs.length > 0) {
      return { message: bareMsgs[0], fieldErrors };
    }
  }

  return { message: statusFallback(status), fieldErrors };
}

export function extractApiErrorMessage(payload: unknown, status?: number): string {
  return extractApiErrorDetails(payload, status).message;
}

export function normalizeIndianMobileInput(raw: string): {
  valid: boolean;
  normalized10: string;
  e164: string;
  error?: string;
} {
  let digits = (raw || '').trim().replace(/[\s\-()]/g, '');
  if (digits.startsWith('+')) {
    digits = digits.slice(1);
  }
  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }
  digits = digits.replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      normalized10: digits,
      e164: digits ? `+91${digits}` : '',
      error: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    };
  }
  return {
    valid: true,
    normalized10: digits,
    e164: `+91${digits}`,
  };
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
      if (!skipAuth && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kaamsetu:auth-expired'));
      }
      const { message, fieldErrors } = extractApiErrorDetails(parsed, 401);
      throw new ApiClientError(
        parsed && (parsed.error || parsed.message) ? message : 'Verification failed or session expired. Please try again.',
        { status: 401, code: 'AUTH_EXPIRED', isAuthError: true, fieldErrors, details: parsed }
      );
    }

    if (!response.ok) {
      const { message, fieldErrors } = extractApiErrorDetails(parsed, response.status);
      throw new ApiClientError(message, {
        status: response.status,
        code: (parsed && typeof parsed.code === 'string' && parsed.code) || `HTTP_${response.status}`,
        fieldErrors,
        details: parsed,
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
