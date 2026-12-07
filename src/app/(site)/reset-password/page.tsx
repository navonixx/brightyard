import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AuthFallback, AuthShell } from "@/components/account/auth-shell";
import { ResetForm } from "@/components/account/auth-forms";
import "@/styles/site/account.css";

export const metadata: Metadata = { title: "Choose a new password", description: "Choose a new password for your Alderwell Creative account.", robots: { index: false }, alternates: { canonical: "/reset-password" } };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <Reset searchParams={searchParams} />
    </Suspense>
  );
}

async function Reset({ searchParams }: { searchParams: PageProps<"/reset-password">["searchParams"] }) {
  const sp = await searchParams;
  const token = String((Array.isArray(sp.token) ? sp.token[0] : sp.token) ?? "").slice(0, 100);
  return (
    <AuthShell title="Choose a new password" lead={token ? "Enter a new password for your account." : "This link is missing its code."} footer={<Link href="/forgot-password">Ask for a new link</Link>}>
      {token ? <ResetForm token={token} /> : null}
    </AuthShell>
  );
}
