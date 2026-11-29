import { useMutation } from "@tanstack/react-query";
import type { ApiError } from "@/lib/apiClient";
import { signUp } from "@/features/auth/auth.service";
import type { SignUpPayload, User } from "@/features/auth/auth.types";

// Typing the error as ApiError lets the form read error.fieldErrors without casting.
// Safe because the apiClient interceptor turns every HTTP failure into an ApiError.
export function useSignUp() {
  return useMutation<User, ApiError, SignUpPayload>({
    mutationFn: signUp,
  });
}

// TODO(F02-3): export a useSignIn() hook, typed like useSignUp: useMutation<?, ApiError, ?>.
