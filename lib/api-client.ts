export const API_BASE =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')) ||
  '/api/v1';

// In-memory auth token for Bearer header compatibility (never stored in localStorage)
let inMemoryToken: string | null = null;

export function setInMemoryAuthToken(token: string | null) {
  inMemoryToken = token;
}

export function getInMemoryAuthToken(): string | null {
  return inMemoryToken;
}

export const AUTH_EXPIRED_EVENT = 'apex-auth-expired';

const PUBLIC_AUTH_PATHS = new Set([
  '/auth/login',
  '/auth/setup',
  '/auth/setup-status',
  '/auth/forgot-password',
  '/auth/reset-password',
]);

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  code?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  errors?: { field: string; message: string }[];
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { isFormData?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { isFormData, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);
  headers.set('X-Requested-With', 'XMLHttpRequest');

  if (!isFormData && rest.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = path.startsWith('http') ? path : `${API_BASE}${normalizedPath}`;
  const res = await fetch(url, {
    credentials: 'include',
    ...rest,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }
    return { success: true, data: null as T };
  }

  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !json.success) {
    if (
      res.status === 401 &&
      typeof window !== 'undefined' &&
      !PUBLIC_AUTH_PATHS.has(normalizedPath)
    ) {
      setInMemoryAuthToken(null);
      window.dispatchEvent(
        new CustomEvent(AUTH_EXPIRED_EVENT, {
          detail: { message: json.message || 'Session expired. Please sign in again.' },
        })
      );
    }

    const err = new Error(json.message || `Request failed (${res.status})`) as Error & {
      code?: string;
      status?: number;
      errors?: { field: string; message: string }[];
    };
    err.code = json.code;
    err.status = res.status;
    err.errors = json.errors;
    throw err;
  }

  return json;
}
