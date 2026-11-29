import type { Metadata } from "next";
import { SigninPage } from "@/features/auth/components/SigninPage/SigninPage";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SigninRoute() {
  return <SigninPage />;
}
