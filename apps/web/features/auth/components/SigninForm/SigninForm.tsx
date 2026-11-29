"use client";

import type { FormEvent } from "react";
import type { SignInPayload } from "@/features/auth/auth.types";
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

export function SigninForm({ onSubmit, isSubmitting, submitError }: SigninFormProps) {
  // TODO(F02-5): Add client-side validation, following SignupForm:
  //   - keep ONLY the client errors in state (which type from auth.types fits?)
  //   - call your validateSignIn() before onSubmit, and stop if there are errors
  //   - trim the email before sending, but NOT the password. Why not the password?
  // Right now it sends whatever was typed, with no checks.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(readFormValues(event.currentTarget));
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <FormField
        autoComplete="email"
        label="Email"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />
      {/* TODO(F02-6): Add the password field. Which autoComplete value does sign-in use,
          and what goes wrong for users if you copy "new-password" from sign-up?
          Then pass `error` to BOTH fields. Can a sign-in 401 ever have field errors? */}
      {submitError && <ErrorMessage message={submitError.message} />}
      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
