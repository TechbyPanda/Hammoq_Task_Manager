import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SIGN_IN_MESSAGES,
  SIGN_UP_MESSAGES,
} from "./auth.constants";
import type { ApiFieldError } from "@/lib/apiClient";
import type {
  FieldErrors,
  SignInField,
  SignInPayload,
  SignUpField,
  SignUpFormValues,
} from "./auth.types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export function toFieldErrorMap(fieldErrors: ApiFieldError[]): FieldErrors {
  return Object.fromEntries(fieldErrors.map(({ field, message }) => [field, message]));
}

export function validateSignIn(values: SignInPayload): FieldErrors<SignInField> {
  const errors: FieldErrors<SignInField> = {};

  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = SIGN_IN_MESSAGES.emailInvalid;
  if (!values.password) errors.password = SIGN_IN_MESSAGES.passwordRequired;

  return errors;
}
