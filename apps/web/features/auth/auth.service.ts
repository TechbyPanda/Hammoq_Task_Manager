import { API_ENDPOINTS } from "@/constants/api";
import { apiClient } from "@/lib/apiClient";
import type { SignUpPayload, User } from "./auth.types";

// Services are plain async functions: URL + payload in, typed data out. No React here,
// so they can be reused by any hook (or a test) without rendering anything.
export const signUp = async (payload: SignUpPayload) => {
  const { data } = await apiClient.post<User>(API_ENDPOINTS.AUTH_SIGN_UP, payload);
  return data;
};

// TODO(F02-2): export a signIn(payload: SignInPayload) function.
// Same shape as signUp above. Use the endpoint you added in F02-1. What does it return on success?
