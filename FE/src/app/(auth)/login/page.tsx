import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { loginAction } from "@/features/auth/actions";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Masuk | TitipTin",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const parameters = await searchParams;
  const next = getSafeRedirectPath(parameters.next ?? null);

  return (
    <div className="auth-card">
      <div className="auth-card-heading">
        <p className="section-kicker">Selamat datang kembali</p>
        <h2>Masuk ke TitipTin</h2>
        <p>Gunakan email dan kata sandi akun Anda.</p>
      </div>
      <LoginForm action={loginAction} next={next} />
    </div>
  );
}
