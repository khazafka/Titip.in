import Link from "next/link";
import { redirect } from "next/navigation";

import { LogoutButton } from "@/components/auth/logout-button";
import { createClient } from "@/lib/supabase/server";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/login?next=/dashboard");
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark">T</span>
          <span>TitipTin</span>
        </Link>
        <nav aria-label="Navigasi aplikasi" className="app-nav">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/sessions">Sesi aktif</Link>
          <LogoutButton />
        </nav>
      </header>
      {children}
    </div>
  );
}
