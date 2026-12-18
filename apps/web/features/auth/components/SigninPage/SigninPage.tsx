"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import type { SignInPayload } from "@/features/auth/auth.types";
import { AuthCard } from "@/features/auth/components/AuthCard/AuthCard";
import { SigninForm } from "@/features/auth/components/SigninForm/SigninForm";
import { useSignIn } from "@/features/auth/hooks/useAuthMutations";

export function SigninPage() {
  const router = useRouter();
  const { mutate: signIn, isPending, error } = useSignIn();

  const handleSignIn = (payload: SignInPayload) => {
    signIn(payload, { onSuccess: () => router.replace(ROUTES.home) });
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
      <SigninForm isSubmitting={isPending} onSubmit={handleSignIn} submitError={error} />
    </AuthCard>
  );
}
