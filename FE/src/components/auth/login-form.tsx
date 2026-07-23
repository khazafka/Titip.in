"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  INITIAL_AUTH_STATE,
  type AuthActionState,
} from "@/features/auth/action-handlers";

type LoginFormProps = {
  action: (
    previousState: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>;
  next?: string;
};

function FieldError({
  errors,
  id,
}: {
  errors: string[] | undefined;
  id: string;
}) {
  if (!errors?.length) {
    return null;
  }

  return (
    <span className="field-error" id={id}>
      {errors[0]}
    </span>
  );
}

export function LoginForm({ action, next = "/dashboard" }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_AUTH_STATE,
  );

  return (
    <form action={formAction} className="auth-form" noValidate>
      <input name="next" type="hidden" value={next} />

      <div className="form-field">
        <label htmlFor="login-email">Email</label>
        <input
          aria-describedby="login-email-error"
          aria-invalid={Boolean(state.fieldErrors.email)}
          autoComplete="email"
          id="login-email"
          inputMode="email"
          name="email"
          placeholder="nama@perusahaan.com"
          required
          type="email"
        />
        <FieldError errors={state.fieldErrors.email} id="login-email-error" />
      </div>

      <div className="form-field">
        <label htmlFor="login-password">Kata sandi</label>
        <input
          aria-describedby="login-password-error"
          aria-invalid={Boolean(state.fieldErrors.password)}
          autoComplete="current-password"
          id="login-password"
          name="password"
          required
          type="password"
        />
        <FieldError
          errors={state.fieldErrors.password}
          id="login-password-error"
        />
      </div>

      {state.message ? (
        <div className="form-alert form-alert-error" role="alert">
          {state.message}
        </div>
      ) : null}

      <button className="primary-button" disabled={pending} type="submit">
        {pending ? "Memeriksa akun…" : "Masuk"}
      </button>

      <p className="auth-form-switch">
        Belum punya akun? <Link href="/register">Buat akun</Link>
      </p>
    </form>
  );
}
