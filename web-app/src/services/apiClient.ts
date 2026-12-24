import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { ApiResponse } from '../types';
import { API_BASE_URL, getStoredUserId } from '../utils';
import { ENDPOINTS } from './endpoints';

// Endpoints where HTTP 401 means invalid credentials, NOT an expired session
const NON_SESSION_401_PATHS = [ENDPOINTS.LOGIN, ENDPOINTS.CHANGE_PASSWORD];

export class ApiError extends Error {
  status?: number;
  code?: string;
  errors?: string[];
  isNetworkError: boolean;
  isAuthError: boolean;
  isValidationError: boolean;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      errors?: string[];
      isNetworkError?: boolean;
    } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.errors = options.errors;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isAuthError = options.status === 401;
    this.isValidationError = options.status === 400 || options.status === 422;
  }
}

type UnauthorizedHandler = (reason: string) => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Registers a callback invoked when the backend rejects a protected request
 * with HTTP 401 (missing/expired User-Id header).
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

function shouldTriggerSessionExpiry(url?: string, status?: number): boolean {
  if (status !== 401 || !url) return false;
  return !NON_SESSION_401_PATHS.some((path) => url.includes(path));
}

function extractServerMessage(data: unknown): { message?: string; errors?: string[] } {
  if (!data) return {};
  if (typeof data === 'object') {
    const obj = data as { message?: unknown; errors?: unknown; error?: unknown };
    const errors = Array.isArray(obj.errors)
      ? obj.errors.filter((item): item is string => typeof item === 'string')
      : undefined;
    const message =
      typeof obj.message === 'string' && obj.message.trim()
        ? obj.message.trim()
        : typeof obj.error === 'string' && obj.error.trim()
          ? obj.error.trim()
          : undefined;
    return { message, errors };
  }
  if (typeof data === 'string') {
    const trimmed = data.trim();
    if (!trimmed) return {};
    // Avoid dumping raw HTML error pages into toasts
    if (trimmed.startsWith('<')) {
      return { message: 'The server returned an unexpected response.' };
    }
    return { message: trimmed.slice(0, 220) };
  }
  return {};
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError;
    const status = axiosErr.response?.status;
    const { message, errors } = extractServerMessage(axiosErr.response?.data);

    if (!axiosErr.response) {
      const isTimeout = axiosErr.code === 'ECONNABORTED';
      return new ApiError(
        isTimeout
          ? 'Request timed out. Please verify the PHP server is running and try again.'
          : 'Unable to reach the backend server. Ensure XAMPP Apache and MySQL are running.',
        { code: axiosErr.code, isNetworkError: true }
      );
    }

    const fallback =
      status === 401
        ? 'Your session is invalid or has expired. Please log in again.'
        : status === 404
          ? 'The requested resource was not found.'
          : status === 405
            ? 'HTTP method not allowed by backend endpoint.'
            : status === 409
              ? 'This record already exists.'
              : status && status >= 500
                ? 'Internal server error on the PHP backend.'
                : axiosErr.message || 'Request failed.';

    return new ApiError(errors?.length ? errors.join(' ') : message || fallback, {
      status,
      code: axiosErr.code,
      errors,
    });
  }

  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  return new ApiError('An unexpected error occurred.');
}

/**
 * Centralized Axios client matching the Android RetrofitClient configuration.
 * - Uses VITE_API_BASE_URL (default `/blueprint` via Vite dev proxy)
 * - Injects `User-Id` header automatically from localStorage session
 * - Does NOT hardcode `Content-Type` so FormData multipart uploads include the boundary
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const userId = getStoredUserId();
  if (userId) {
    config.headers.set('User-Id', String(userId));
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    // Handle PHP endpoints (e.g., login.php) that return HTTP 200 with { status: "error" }
    const payload = response.data as Partial<ApiResponse> | string | undefined;
    if (typeof payload === 'string') {
      const trimmed = payload.trim();
      const contentType = String(response.headers?.['content-type'] ?? '').toLowerCase();
      if (contentType.includes('text/html') || trimmed.startsWith('<')) {
        const isDbConnError =
          /target machine actively refused|not allowed to connect|DB connection failed/i.test(
            trimmed
          );
        return Promise.reject(
          new ApiError(
            isDbConnError
              ? 'Database connection failed. Please make sure XAMPP MySQL/MariaDB is running.'
              : 'The backend returned an unexpected HTML error instead of JSON.',
            { status: response.status }
          )
        );
      }
    }
    if (payload && typeof payload === 'object' && payload.status === 'error') {
      const { message, errors } = extractServerMessage(payload);
      return Promise.reject(
        new ApiError(errors?.length ? errors.join(' ') : message || 'Request failed.', {
          status: response.status,
          errors,
        })
      );
    }
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const normalized = normalizeApiError(error);

    if (shouldTriggerSessionExpiry(error.config?.url, status) && unauthorizedHandler) {
      unauthorizedHandler(normalized.message);
    }

    return Promise.reject(normalized);
  }
);

export function getApiErrorMessage(error: unknown): string {
  return normalizeApiError(error).message;
}

export async function requestJson<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<T>(config);
  return response.data;
}

export function requireSessionUserId(): number {
  const userId = getStoredUserId();
  if (!userId) {
    const err = new ApiError('Please log in to continue.', { status: 401 });
    if (unauthorizedHandler) unauthorizedHandler(err.message);
    throw err;
  }
  return userId;
}
