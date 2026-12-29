import {
  API_CONFIG,
  API_ENDPOINTS,
  notifyUnauthorized,
  resolveDynamicHeaders,
} from '@/src/shared/config/apiConfig';
import type { ProblemDetail } from '@/src/shared/types/api';

export { API_CONFIG, API_ENDPOINTS };

export class ApiError extends Error {
  public readonly status: number;
  public readonly problem?: ProblemDetail;

  constructor(message: string, status: number, problem?: ProblemDetail) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  timeoutMs?: number;
  /** Set true on login/register/session-probe calls so a 401 is handled inline instead of redirecting globally. */
  skipAuthRedirect?: boolean;
}

/**
 * Builds a full request URL supporting both absolute API_CONFIG.baseUrl values
 * (e.g. "http://localhost:8080/api") and relative paths (e.g. "/api").
 */
export function buildApiUrl(path: string, params?: RequestOptions['params']): string {
  const normalizedBase = API_CONFIG.baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const combined = `${normalizedBase}${normalizedPath}`;

  const isAbsolute = /^https?:\/\//i.test(combined);
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:3000';
  const url = isAbsolute ? new URL(combined) : new URL(combined, origin);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return isAbsolute ? url.toString() : `${url.pathname}${url.search}`;
}

/**
 * Builds the browser redirect URL for Spring Security OAuth2 authorization initiation.
 */
export function buildOAuthAuthorizationUrl(provider: string): string {
  const path = API_ENDPOINTS.auth.oauthAuthorize(provider);
  if (!API_CONFIG.oauthBaseUrl) {
    return path;
  }
  return `${API_CONFIG.oauthBaseUrl}${path}`;
}

/**
 * HTTP client prepared for Spring Boot REST APIs (BFF cookies or Bearer headers).
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    body,
    params,
    headers,
    timeoutMs = API_CONFIG.timeoutMs,
    signal,
    skipAuthRedirect = false,
    ...rest
  } = options;

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', () => controller.abort(), { once: true });
    }
  }

  try {
    const dynamicHeaders = await resolveDynamicHeaders();

    const response = await fetch(buildApiUrl(path, params), {
      ...rest,
      signal: controller.signal,
      credentials: API_CONFIG.credentials,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...dynamicHeaders,
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      let problem: (ProblemDetail & { message?: string; error?: string }) | undefined;
      try {
        problem = (await response.json()) as ProblemDetail & { message?: string; error?: string };
      } catch {
        problem = undefined;
      }

      const errorMessage =
        problem?.detail ??
        problem?.message ??
        problem?.title ??
        problem?.error ??
        `Request failed with status ${response.status}`;

      if (response.status === 401 && !skipAuthRedirect) {
        notifyUnauthorized();
      }

      throw new ApiError(errorMessage, response.status, problem);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json') && response.status === 200) {
      const text = await response.text();
      return (text ? JSON.parse(text) : undefined) as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(`Request timed out after ${timeoutMs}ms`, 408);
    }
    throw err;
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}
