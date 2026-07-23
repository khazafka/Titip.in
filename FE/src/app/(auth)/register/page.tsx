import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";
import { registerAction } from "@/features/auth/actions";

export const metadata: Metadata = {
  title: "Daftar | TitipTin",
};

export default function RegisterPage() {
  return (
    <div className="auth-card">
      <div className="auth-card-heading">
        <p className="section-kicker">Mulai dengan akun kerja</p>
        <h2>Buat akun TitipTin</h2>
        <p>Nama tampilan membantu rekan kerja mengenali pesanan Anda.</p>
      </div>
      <RegisterForm action={registerAction} />
    </div>
  );
}
