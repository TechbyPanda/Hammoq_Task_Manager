"use client";

import { useState, type FormEvent } from "react";
import type { FieldErrors, SignInField, SignInPayload } from "@/features/auth/auth.types";
import { hasFieldErrors, toFieldErrorMap, validateSignIn } from "@/features/auth/auth.validation";
import { Button } from "@/components/ui/Button/Button";
import { ErrorMessage } from "@/components/ui/FeedbackMessage/ErrorMessage";
import { FormField } from "@/components/ui/FormField/FormField";
import type { ApiError } from "@/lib/apiClient";
import styles from "./SigninForm.module.css";

type SigninFormProps = {
  onSubmit: (payload: SignInPayload) => void;
  isSubmitting: boolean;
  submitError: ApiError | null;
};

function readFormValues(form: HTMLFormElement): SignInPayload {
  const formData = new FormData(form);
  return {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
}

function toSignInPayload(values: SignInPayload): SignInPayload {
  return {
    email: values.email.trim(),
    password: values.password,
  };
}

export function SigninForm({ onSubmit, isSubmitting, submitError }: SigninFormProps) {
  const [clientErrors, setClientErrors] = useState<FieldErrors<SignInField>>({});

  const serverErrors: FieldErrors = submitError ? toFieldErrorMap(submitError.fieldErrors) : {};
  const errorFor = (field: SignInField) => clientErrors[field] ?? serverErrors[field];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = readFormValues(event.currentTarget);
    const errors = validateSignIn(values);

    setClientErrors(errors);
    if (hasFieldErrors(errors)) return;

    onSubmit(toSignInPayload(values));
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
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
        autoComplete="current-password"
        error={errorFor("password")}
        label="Password"
        name="password"
        required
        type="password"
      />
      {submitError && <ErrorMessage message={submitError.message} />}
      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
