import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="auth-shell">
      <section className="auth-intro" aria-labelledby="auth-brand-heading">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            T
          </span>
          <span>TitipTin</span>
        </Link>
        <div>
          <p className="eyebrow">Titip makanan kantor, lebih tertata</p>
          <h1 id="auth-brand-heading">
            Satu alur untuk pesanan dan pembayaran yang jelas.
          </h1>
          <p>
            Akun Anda melindungi sesi, pesanan, dan informasi pembayaran
            melalui Supabase Auth dan Row-Level Security.
          </p>
        </div>
        <p className="auth-security-note">
          Kata sandi diproses oleh Supabase Auth dan tidak disimpan oleh
          aplikasi TitipTin.
        </p>
      </section>
      <section className="auth-panel">{children}</section>
    </main>
  );
}
