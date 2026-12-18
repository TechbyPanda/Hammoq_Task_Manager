import axios from "axios";
import { API_BASE_URL, API_TIMEOUT_MS, FALLBACK_ERROR_MESSAGE } from "@/constants/api";

// One entry of the backend's 400 response: { message, errors: [{ field, message }] }.
export type ApiFieldError = {
  field: string;
  message: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly fieldErrors: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  // The auth token lives in an httpOnly cookie set by the API (:4000). The web app runs on :3000,
  // so this is a cross-origin request: without withCredentials the browser neither stores
  // nor sends that cookie. The backend must answer with CORS credentials: true to match.
  withCredentials: true,
});

// This interceptor is the ONLY place that knows the backend's error JSON shape.
// Components and hooks only ever see ApiError.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);

    const body = error.response?.data;
    const message = body?.message ?? FALLBACK_ERROR_MESSAGE;
    const fieldErrors = Array.isArray(body?.errors) ? body.errors : [];
    return Promise.reject(new ApiError(message, error.response?.status, fieldErrors));
  },
);
