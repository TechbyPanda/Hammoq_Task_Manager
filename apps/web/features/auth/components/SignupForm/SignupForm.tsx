"use client";

import { useState, type FormEvent } from "react";
import { NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/features/auth/auth.constants";
import type { ApiError } from "@/lib/apiClient";
import { hasFieldErrors, toFieldErrorMap, validateSignUp } from "@/features/auth/auth.validation";
import type { FieldErrors, SignUpField, SignUpFormValues, SignUpPayload } from "@/features/auth/auth.types";
import { Button } from "@/components/ui/Button/Button";
import { ErrorMessage } from "@/components/ui/FeedbackMessage/ErrorMessage";
import { FormField } from "@/components/ui/FormField/FormField";
import styles from "./SignupForm.module.css";

type SignupFormProps = {
  onSubmit: (payload: SignUpPayload) => void;
  isSubmitting: boolean;
  submitError: ApiError | null;
};

// Uncontrolled inputs: the DOM holds the values, we read them once on submit.
// No per-keystroke state or re-renders for a form that is only read on submit.
function readFormValues(form: HTMLFormElement): SignUpFormValues {
  const formData = new FormData(form);
  return {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };
}

// Pick fields explicitly: confirmPassword is UI-only and the backend's strict schema rejects it.
function toSignUpPayload(values: SignUpFormValues): SignUpPayload {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    password: values.password,
  };
}

export function SignupForm({ onSubmit, isSubmitting, submitError }: SignupFormProps) {
  // Only client-side errors are state. Server errors are DERIVED from submitError below,
  // never copied into state with a useEffect (that would be two sources of truth).
  const [clientErrors, setClientErrors] = useState<FieldErrors<SignUpField>>({});

  const serverErrors: FieldErrors = submitError ? toFieldErrorMap(submitError.fieldErrors) : {};
  const errorFor = (field: SignUpField) => clientErrors[field] ?? serverErrors[field];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = readFormValues(event.currentTarget);
    const errors = validateSignUp(values);

    setClientErrors(errors);
    if (hasFieldErrors(errors)) return;

    onSubmit(toSignUpPayload(values));
  };

  // noValidate: turn off the browser's popup bubbles so ALL errors show the same way (inline).
  // The HTML attributes (type, maxLength, autoComplete) stay for keyboards, password managers and a11y.
  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="name"
        error={errorFor("name")}
        label="Name"
        maxLength={NAME_MAX_LENGTH}
        name="name"
        placeholder="Jane Doe"
        required
      />
      <FormField
        autoComplete="email"
        error={errorFor("email")}
        label="Email"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />
      <FormField
        autoComplete="new-password"
        error={errorFor("password")}
        label="Password"
        maxLength={PASSWORD_MAX_LENGTH}
        minLength={PASSWORD_MIN_LENGTH}
        name="password"
        required
        type="password"
      />
      <FormField
        autoComplete="new-password"
        error={errorFor("confirmPassword")}
        label="Confirm password"
        maxLength={PASSWORD_MAX_LENGTH}
        name="confirmPassword"
        required
        type="password"
      />
      {submitError && <ErrorMessage message={submitError.message} />}
      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
