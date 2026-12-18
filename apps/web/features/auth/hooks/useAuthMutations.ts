import { useMutation } from "@tanstack/react-query";
import type { ApiError } from "@/lib/apiClient";
import { signIn, signUp } from "@/features/auth/auth.service";
import type { SignInPayload, SignUpPayload, User } from "@/features/auth/auth.types";

export function useSignUp() {
  return useMutation<User, ApiError, SignUpPayload>({
    mutationFn: signUp,
  });
}

export function useSignIn() {
  return useMutation<User, ApiError, SignInPayload>({
    mutationFn: signIn,
  });
}
