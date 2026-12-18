import type { Metadata } from "next";
import { SignupPage } from "@/features/auth/components/SignupPage/SignupPage";

// Route files stay Server Components (thin: metadata + render the page component).
// Interactivity lives in SignupPage, which is marked "use client".
export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignupRoute() {
  return <SignupPage />;
}
