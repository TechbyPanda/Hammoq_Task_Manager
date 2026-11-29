import { API_ENDPOINTS } from "@/constants/api";
import { apiClient } from "@/lib/apiClient";
import type { SignInPayload, SignUpPayload, User } from "./auth.types";

// Services are plain async functions: URL + payload in, typed data out. No React here,
// so they can be reused by any hook (or a test) without rendering anything.
export const signUp = async (payload: SignUpPayload) => {
  const { data } = await apiClient.post<User>(API_ENDPOINTS.AUTH_SIGN_UP, payload);
  return data;
};

// On success the API sets the httpOnly auth cookie and returns the public user.
export const signIn = async (payload: SignInPayload) => {
  const { data } = await apiClient.post<User>(API_ENDPOINTS.AUTH_SIGN_IN, payload);
  return data;
};
