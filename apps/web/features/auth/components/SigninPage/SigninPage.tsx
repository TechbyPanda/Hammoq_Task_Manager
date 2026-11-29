"use client";

import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import type { SignInPayload } from "@/features/auth/auth.types";
import { AuthCard } from "@/features/auth/components/AuthCard/AuthCard";
import { SigninForm } from "@/features/auth/components/SigninForm/SigninForm";

export function SigninPage() {
  // TODO(F02-4): Replace this placeholder with the real flow, the same way SignupPage does it:
  //   - get { mutate, isPending, error } from your useSignIn() hook
  //   - on success, send the user to the task board
  //   - pass isPending and error down to <SigninForm> (they are hard-coded below)
  // Question: should it be router.push or router.replace after sign-in? Why?
  const handleSignIn = (payload: SignInPayload) => {
    window.alert(`Sign-in not wired yet. Would send: ${payload.email}`);
  };

  return (
    <AuthCard
      description="Welcome back. Sign in to see your tasks."
      footer={
        <>
          New here? <Link href={ROUTES.signUp}>Create an account</Link>
        </>
      }
      title="Sign in"
    >
      <SigninForm isSubmitting={false} onSubmit={handleSignIn} submitError={null} />
    </AuthCard>
  );
}
