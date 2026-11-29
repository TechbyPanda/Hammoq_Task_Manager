"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import type { SignUpPayload } from "@/features/auth/auth.types";
import { AuthCard } from "@/features/auth/components/AuthCard/AuthCard";
import { SignupForm } from "@/features/auth/components/SignupForm/SignupForm";
import { useSignUp } from "@/features/auth/hooks/useAuthMutations";

// Page component = orchestration only: which hook, where to go on success, page layout.
// It knows nothing about fields or validation; SignupForm knows nothing about routing or the API.
export function SignupPage() {
  const router = useRouter();
  const { mutate: signUp, isPending, error } = useSignUp();

  const handleSignUp = (payload: SignUpPayload) => {
    // The API has already set the auth cookie by the time this succeeds.
    // replace, not push: "Back" should not return to a sign-up form for an account that now exists.
    signUp(payload, { onSuccess: () => router.replace(ROUTES.home) });
  };

  return (
    <AuthCard
      description="Sign up to start organising your tasks."
      footer={
        <>
          Already have an account? <Link href={ROUTES.signIn}>Sign in</Link>
        </>
      }
      title="Create your account"
    >
      <SignupForm isSubmitting={isPending} onSubmit={handleSignUp} submitError={error} />
    </AuthCard>
  );
}
