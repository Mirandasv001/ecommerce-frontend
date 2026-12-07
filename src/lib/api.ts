/**
 * API Client Wrapper
 * Handles base URL, common headers, and error handling for API requests.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  skipAuth?: boolean;
}

interface ApiError extends Error {
  status?: number;
  data?: unknown;
}

/**
 * Builds a URL with query parameters
 */
function buildUrl(endpoint: string, params?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  return url.toString();
}

/**
 * Default headers for API requests.
 * Authentication is never resolved here: the session token lives in an
 * httpOnly cookie and is only attached by `serverApiFetch` on the server.
 */
function getDefaultHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
}

/**
 * Handles API response and errors
 */
async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');
  const isJson = contentType?.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const error: ApiError = new Error(
      (data as { message?: string })?.message || `HTTP Error: ${response.status}`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data as T;
}

/**
 * Main API fetch wrapper
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, ...fetchOptions } = options;
  delete (fetchOptions as Partial<RequestOptions>).skipAuth;

  const url = buildUrl(endpoint, params);

  const config: RequestInit = {
    ...fetchOptions,
    headers: {
      ...getDefaultHeaders(),
      ...headers,
    },
  };

  try {
    const response = await fetch(url, config);
    return handleResponse<T>(response);
  } catch (error) {
    // Re-throw API errors as-is
    if (error instanceof Error && 'status' in error) {
      throw error;
    }
    // Handle network errors
    throw new Error(
      error instanceof Error ? error.message : 'Network error occurred'
    );
  }
}

/**
 * Convenience methods for common HTTP verbs
 */
export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    apiFetch<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  patch: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    apiFetch<T>(endpoint, { ...options, method: 'DELETE' }),
};

/**
 * Server-side API fetch (for Server Components/Actions)
 * Uses server-side cookies via headers
 */
export async function serverApiFetch<T>(
  endpoint: string,
  options: RequestOptions & { cookies?: string } = {}
): Promise<T> {
  const { params, cookies, headers, ...fetchOptions } = options;
  delete (fetchOptions as Partial<RequestOptions>).skipAuth;

  const url = buildUrl(endpoint, params);

  const config: RequestInit = {
    ...fetchOptions,
    headers: {
      ...getDefaultHeaders(),
      ...(cookies ? { Cookie: cookies } : {}),
      ...headers,
    },
    // Ensure fresh data for server components
    cache: 'no-store',
  };

  const response = await fetch(url, config);
  return handleResponse<T>(response);
}

export { API_BASE_URL };
export type { RequestOptions, ApiError };