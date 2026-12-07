import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthFallback, AuthShell } from "@/components/account/auth-shell";
import { LoginForm } from "@/components/account/auth-forms";
import { currentUser, safeNext } from "@/lib/accounts/session";
import "@/styles/site/account.css";

export const metadata: Metadata = { title: "Log in", description: "Log in to your Alderwell Creative account to see your saved library items, plan and settings.", robots: { index: false }, alternates: { canonical: "/login" } };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const sp = await searchParams;
  const next = safeNext(Array.isArray(sp.next) ? sp.next[0] : sp.next);
  if (await currentUser()) redirect(next);
  const signupHref = next === "/account" ? "/signup" : `/signup?next=${encodeURIComponent(next)}`;
  return (
    <AuthShell
      title="Welcome back"
      lead="Log in to your account."
      footer={
        <>
          New here? <Link href={signupHref}>Create a free account</Link>
        </>
      }
    >
      <LoginForm next={next} />
    </AuthShell>
  );
}
