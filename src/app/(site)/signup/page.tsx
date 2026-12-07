import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthFallback, AuthShell } from "@/components/account/auth-shell";
import { SignupForm } from "@/components/account/auth-forms";
import { currentUser, safeNext } from "@/lib/accounts/session";
import "@/styles/site/account.css";

export const metadata: Metadata = { title: "Create a free account", description: "Create a free Alderwell Creative account: save library items, copy prompts and manage your plan.", alternates: { canonical: "/signup" } };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <Signup searchParams={searchParams} />
    </Suspense>
  );
}

async function Signup({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  const next = raw ? safeNext(raw) : undefined;
  if (await currentUser()) redirect(next ?? "/account");
  return (
    <AuthShell
      title="Create your free account"
      lead="It takes less than a minute. No card needed."
      footer={
        <>
          Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}>Log in</Link>
        </>
      }
    >
      <SignupForm next={next} />
    </AuthShell>
  );
}
