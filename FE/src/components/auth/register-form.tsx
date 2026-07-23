"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  INITIAL_AUTH_STATE,
  type AuthActionState,
} from "@/features/auth/action-handlers";

type RegisterFormProps = {
  action: (
    previousState: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>;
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

export function RegisterForm({ action }: RegisterFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_AUTH_STATE,
  );

  if (state.status === "success") {
    return (
      <div className="auth-success" role="status">
        <span aria-hidden="true">✓</span>
        <h2>Konfirmasi email Anda</h2>
        <p>{state.message}</p>
        <Link className="secondary-button" href="/login">
          Kembali ke halaman masuk
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="auth-form" noValidate>
      <div className="form-field">
        <label htmlFor="register-name">Nama tampilan</label>
        <input
          aria-describedby="register-name-error"
          aria-invalid={Boolean(state.fieldErrors.displayName)}
          autoComplete="name"
          id="register-name"
          maxLength={100}
          name="displayName"
          placeholder="Nama yang dilihat rekan kerja"
          required
          type="text"
        />
        <FieldError
          errors={state.fieldErrors.displayName}
          id="register-name-error"
        />
      </div>

      <div className="form-field">
        <label htmlFor="register-email">Email</label>
        <input
          aria-describedby="register-email-error"
          aria-invalid={Boolean(state.fieldErrors.email)}
          autoComplete="email"
          id="register-email"
          inputMode="email"
          name="email"
          placeholder="nama@perusahaan.com"
          required
          type="email"
        />
        <FieldError
          errors={state.fieldErrors.email}
          id="register-email-error"
        />
      </div>

      <div className="form-field">
        <label htmlFor="register-password">Kata sandi</label>
        <input
          aria-describedby="register-password-help register-password-error"
          aria-invalid={Boolean(state.fieldErrors.password)}
          autoComplete="new-password"
          id="register-password"
          maxLength={72}
          minLength={8}
          name="password"
          required
          type="password"
        />
        <span className="field-help" id="register-password-help">
          Minimal 8 karakter.
        </span>
        <FieldError
          errors={state.fieldErrors.password}
          id="register-password-error"
        />
      </div>

      <div className="form-field">
        <label htmlFor="register-confirm-password">
          Konfirmasi kata sandi
        </label>
        <input
          aria-describedby="register-confirm-password-error"
          aria-invalid={Boolean(state.fieldErrors.confirmPassword)}
          autoComplete="new-password"
          id="register-confirm-password"
          maxLength={72}
          name="confirmPassword"
          required
          type="password"
        />
        <FieldError
          errors={state.fieldErrors.confirmPassword}
          id="register-confirm-password-error"
        />
      </div>

      {state.message ? (
        <div className="form-alert form-alert-error" role="alert">
          {state.message}
        </div>
      ) : null}

      <button className="primary-button" disabled={pending} type="submit">
        {pending ? "Membuat akun…" : "Buat akun"}
      </button>

      <p className="auth-form-switch">
        Sudah punya akun? <Link href="/login">Masuk</Link>
      </p>
    </form>
  );
}
