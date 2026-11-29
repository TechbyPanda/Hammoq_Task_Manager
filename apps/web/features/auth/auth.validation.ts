import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SIGN_UP_MESSAGES,
} from "./auth.constants";
import type { ApiFieldError } from "@/lib/apiClient";
import type { FieldErrors, SignUpField, SignUpFormValues } from "./auth.types";

// Deliberately loose: the backend (Zod z.email()) is the real authority.
// This only catches obvious typos before a network round-trip.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Pure function: values in, errors out. No React, no DOM, so it is trivial to unit-test.
export function validateSignUp(values: SignUpFormValues): FieldErrors<SignUpField> {
  const errors: FieldErrors<SignUpField> = {};

  if (!values.name.trim()) errors.name = SIGN_UP_MESSAGES.nameRequired;
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = SIGN_UP_MESSAGES.emailInvalid;

  if (values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = SIGN_UP_MESSAGES.passwordTooShort;
  } else if (values.password.length > PASSWORD_MAX_LENGTH) {
    errors.password = SIGN_UP_MESSAGES.passwordTooLong;
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = SIGN_UP_MESSAGES.passwordMismatch;
  }

  return errors;
}

export const hasFieldErrors = (errors: FieldErrors) => Object.keys(errors).length > 0;

// Backend sends a list ([{ field, message }]); the form wants a lookup ({ email: "..." }).
export function toFieldErrorMap(fieldErrors: ApiFieldError[]): FieldErrors {
  return Object.fromEntries(fieldErrors.map(({ field, message }) => [field, message]));
}

// TODO(F02-5a): export validateSignIn(values: SignInPayload): FieldErrors<SignInField>.
//   - email: same check as sign-up
//   - password: only "required". Do NOT copy the min/max length rules from sign-up. Why not?
//   - add the new messages to auth.constants.ts (don't write strings inline)
