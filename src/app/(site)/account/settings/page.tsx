import type { Metadata } from "next";
import { Suspense } from "react";
import { DeleteForm, LogoutButton, PasswordForm, ProfileForm } from "@/components/account/auth-forms";
import { requireUser } from "@/lib/accounts/session";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="aw-acct-loading" aria-busy="true" />}>
      <Settings />
    </Suspense>
  );
}

const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

async function Settings() {
  const user = await requireUser("/account/settings");
  return (
    <>
      <header className="aw-acct-head">
        <p className="aw-slate">Your account</p>
        <h1 className="aw-acct-title">Settings</h1>
        <p className="aw-lead">
          Signed in as <b>{user.email}</b> · member since {date(user.created_at)}
        </p>
      </header>
      <section className="aw-acct-panel" aria-labelledby="profile-title">
        <h2 id="profile-title">Profile</h2>
        <ProfileForm name={user.name} marketing={user.marketing_opt_in} />
      </section>
      <section className="aw-acct-panel" aria-labelledby="pw-title">
        <h2 id="pw-title">Password</h2>
        <PasswordForm />
      </section>
      <section className="aw-acct-panel" aria-labelledby="out-title">
        <h2 id="out-title">Log out</h2>
        <p className="aw-acct-note">Log out on this device.</p>
        <LogoutButton />
      </section>
      <section className="aw-acct-panel is-danger" aria-labelledby="del-title">
        <h2 id="del-title">Delete account</h2>
        <p className="aw-acct-note">This permanently deletes your account and everything you saved. It can’t be undone.</p>
        <DeleteForm />
      </section>
    </>
  );
}
