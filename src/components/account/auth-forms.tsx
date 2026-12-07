"use client";

import { useActionState, useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import Link from "next/link";
import { Eye, EyeOff, LogOut } from "lucide-react";
import { changePassword, deleteAccount, logIn, logOut, requestReset, resetPassword, signUp, updateProfile, type FormState } from "@/app/(site)/auth-actions";
import { signedOut } from "@/lib/accounts/me-client";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { name: string; label: string; state: FormState; hint?: string };

function Field({ name, label, state, hint, type = "text", ...rest }: FieldProps) {
  const [show, setShow] = useState(false);
  const error = state?.fields?.[name];
  const id = `f-${name}`;
  const isPassword = type === "password";
  return (
    <div className="aw-field">
      <label htmlFor={id}>{label}</label>
      <div className={isPassword ? "aw-pw" : undefined}>
        <input
          id={id}
          name={name}
          type={isPassword && show ? "text" : type}
          className="aw-input"
          defaultValue={state?.values?.[name]}
          aria-invalid={error ? true : undefined}
          aria-describedby={[error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined}
          {...rest}
        />
        {isPassword && (
          <button type="button" className="aw-pw-toggle" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}>
            {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={`${id}-h`} className="aw-note">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} className="aw-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** Form-level message, announced to screen readers; focuses the first invalid field. */
function Status({ state }: { state: FormState }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!state) return;
    const invalid = ref.current?.closest("form")?.querySelector<HTMLElement>("[aria-invalid='true']");
    invalid?.focus();
  }, [state]);
  return (
    <p ref={ref} role={state?.error ? "alert" : "status"} className={state?.error ? "aw-form-msg is-error" : state?.ok ? "aw-form-msg is-ok" : "aw-sr"}>
      {state?.error ?? state?.ok ?? ""}
    </p>
  );
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" className="aw-btn is-primary aw-auth-submit" disabled={pending} aria-busy={pending || undefined}>
      {pending ? "Please wait…" : children}
    </button>
  );
}

export function SignupForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signUp, null);
  return (
    <form action={action} className="aw-auth-form" noValidate>
      <Status state={state} />
      {next && <input type="hidden" name="next" value={next} />}
      <div className="aw-hp" aria-hidden="true">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Field name="name" label="Your name" state={state} autoComplete="name" required />
      <Field name="email" label="Email" type="email" state={state} autoComplete="email" inputMode="email" required />
      <Field name="password" label="Password" type="password" state={state} autoComplete="new-password" hint="At least 8 characters." required minLength={8} />
      <label className="aw-check">
        <input type="checkbox" name="terms" aria-invalid={state?.fields?.terms ? true : undefined} aria-describedby={state?.fields?.terms ? "f-terms-e" : undefined} />
        <span>
          I agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
        </span>
      </label>
      {state?.fields?.terms && (
        <p id="f-terms-e" className="aw-error">
          {state.fields.terms}
        </p>
      )}
      <label className="aw-check">
        <input type="checkbox" name="marketing" />
        <span>Email me about new library items and offers (optional).</span>
      </label>
      <Submit pending={pending}>Create free account</Submit>
    </form>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(logIn, null);
  return (
    <form action={action} className="aw-auth-form" noValidate>
      <Status state={state} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field name="email" label="Email" type="email" state={state} autoComplete="email" inputMode="email" required />
      <Field name="password" label="Password" type="password" state={state} autoComplete="current-password" required />
      <p className="aw-auth-aside">
        <Link href="/forgot-password">Forgot your password?</Link>
      </p>
      <Submit pending={pending}>Log in</Submit>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestReset, null);
  if (state?.ok)
    return (
      <p className="aw-form-msg is-ok" role="status">
        {state.ok}
      </p>
    );
  return (
    <form action={action} className="aw-auth-form" noValidate>
      <Status state={state} />
      <Field name="email" label="Email" type="email" state={state} autoComplete="email" inputMode="email" required />
      <Submit pending={pending}>Send reset link</Submit>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  return (
    <form action={action} className="aw-auth-form" noValidate>
      <Status state={state} />
      <input type="hidden" name="token" value={token} />
      <Field name="password" label="New password" type="password" state={state} autoComplete="new-password" hint="At least 8 characters." required minLength={8} />
      <Submit pending={pending}>Save new password</Submit>
    </form>
  );
}

export function ProfileForm({ name, marketing }: { name: string; marketing: boolean }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  return (
    <form action={action} className="aw-auth-form" noValidate>
      <Status state={state} />
      <Field name="name" label="Name" state={state} autoComplete="name" defaultValue={state?.values?.name ?? name} required />
      <label className="aw-check">
        <input type="checkbox" name="marketing" defaultChecked={marketing} />
        <span>Email me about new library items and offers.</span>
      </label>
      <Submit pending={pending}>Save profile</Submit>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="aw-auth-form" noValidate key={state?.ok}>
      <Status state={state} />
      <Field name="current" label="Current password" type="password" state={state} autoComplete="current-password" required />
      <Field name="password" label="New password" type="password" state={state} autoComplete="new-password" hint="At least 8 characters." required minLength={8} />
      <Submit pending={pending}>Change password</Submit>
    </form>
  );
}

export function DeleteForm() {
  const [state, action, pending] = useActionState(deleteAccount, null);
  return (
    <form action={action} className="aw-auth-form" noValidate>
      <Status state={state} />
      <Field name="confirm" label="Type DELETE to confirm" state={state} autoComplete="off" required />
      <button type="submit" className="aw-btn is-danger" disabled={pending}>
        {pending ? "Deleting…" : "Delete my account"}
      </button>
    </form>
  );
}

export function LogoutButton({ className = "aw-btn is-ghost is-small" }: { className?: string }) {
  return (
    <form action={logOut} onSubmit={() => signedOut()}>
      <button type="submit" className={className}>
        <LogOut size={16} aria-hidden="true" /> Log out
      </button>
    </form>
  );
}
