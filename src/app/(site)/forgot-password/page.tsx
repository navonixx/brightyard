import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/account/auth-shell";
import { ForgotForm } from "@/components/account/auth-forms";
import "@/styles/site/account.css";

export const metadata: Metadata = { title: "Reset your password", description: "Get a link to reset your Alderwell Creative account password.", robots: { index: false }, alternates: { canonical: "/forgot-password" } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      lead="Enter the email you signed up with and we’ll send you a link to choose a new password."
      footer={
        <>
          Remembered it? <Link href="/login">Log in</Link>
        </>
      }
    >
      <ForgotForm />
    </AuthShell>
  );
}
