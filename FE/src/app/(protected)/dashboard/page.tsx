import { LogoutButton } from "@/components/auth/logout-button";
import {
  getProfileForUser,
  type ProfileQueryClient,
} from "@/features/profile/get-profile";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = error ? null : data?.claims;
  const userId =
    typeof claims?.sub === "string" ? claims.sub : null;

  if (!userId) {
    return (
      <main className="dashboard-shell">
        <section className="dashboard-card" role="alert">
          <p className="eyebrow">Sesi tidak tersedia</p>
          <h1>Profil belum dapat dimuat</h1>
          <p>
            Muat ulang halaman. Jika masalah berlanjut, masuk kembali ke akun
            Anda.
          </p>
        </section>
      </main>
    );
  }

  // Keep the testable profile loader's intentionally narrow interface at this
  // boundary. Supabase's recursive query-builder generic is otherwise too deep
  // for TypeScript to compare structurally.
  const profileClient = supabase as unknown as ProfileQueryClient;
  const result = await getProfileForUser(profileClient, userId);
  const email =
    typeof claims?.email === "string" ? claims.email : "Email akun";

  return (
    <main className="dashboard-shell">
      <section className="dashboard-card">
        <p className="eyebrow">Area terlindungi</p>
        {result.ok ? (
          <>
            <h1>Halo, {result.profile.displayName}</h1>
            <p className="dashboard-email">{email}</p>
            <p>
              Autentikasi dan profil Supabase Anda sudah terhubung. Fitur sesi
              titip dan pesanan akan hadir pada fase P0 berikutnya.
            </p>
          </>
        ) : (
          <>
            <h1>Profil belum dapat dimuat</h1>
            <div className="form-alert form-alert-error" role="alert">
              {result.reason === "missing"
                ? "Profil akun tidak ditemukan. Hubungi pengelola aplikasi."
                : "Terjadi gangguan saat memuat profil. Coba muat ulang halaman."}
            </div>
          </>
        )}
        <div className="dashboard-actions">
          <LogoutButton />
        </div>
      </section>
    </main>
  );
}
