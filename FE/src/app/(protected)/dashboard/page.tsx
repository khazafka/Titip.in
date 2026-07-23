import Link from "next/link";

import { SessionCard } from "@/components/sessions/session-card";
import {
  getProfileForUser,
  type ProfileQueryClient,
} from "@/features/profile/get-profile";
import { getActiveSessions } from "@/features/sessions/queries";
import { getWorkflowServerContext } from "@/features/sessions/server-context";

export default async function DashboardPage() {
  const { supabase, userId, email } = await getWorkflowServerContext();

  if (!userId) {
    return (
      <main className="app-main">
        <section className="empty-state" role="alert">
          <p className="eyebrow">Sesi tidak tersedia</p>
          <h1>Profil belum dapat dimuat</h1>
          <p>Muat ulang halaman atau masuk kembali ke akun Anda.</p>
        </section>
      </main>
    );
  }

  const profileResult = await getProfileForUser(
    supabase as unknown as ProfileQueryClient,
    userId,
  );
  const sessionsResult = await getActiveSessions(supabase, userId);
  const sessions = sessionsResult.ok ? sessionsResult.sessions : [];
  const ownedSessions = sessions.filter((session) => session.isOwned);

  return (
    <main className="app-main">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Dashboard titip</p>
          <h1>
            Halo,{" "}
            {profileResult.ok ? profileResult.profile.displayName : "rekan"}
          </h1>
          <p>{email}</p>
        </div>
        <Link className="primary-button" href="/sessions/new">
          Buat sesi titip
        </Link>
      </section>

      <section aria-label="Ringkasan sesi" className="metric-grid">
        <article>
          <span>{sessions.length}</span>
          <p>Sesi aktif</p>
        </article>
        <article>
          <span>{ownedSessions.length}</span>
          <p>Sesi aktif milik Anda</p>
        </article>
        <article>
          <span>{sessions.length - ownedSessions.length}</span>
          <p>Sesi untuk dipesan</p>
        </article>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Pesan sebelum terlambat</p>
            <h2>Sesi terbuka</h2>
          </div>
          <Link className="text-link" href="/sessions">
            Lihat semua
          </Link>
        </div>

        {!sessionsResult.ok ? (
          <div className="form-alert form-alert-error" role="alert">
            Sesi aktif belum dapat dimuat. Coba muat ulang halaman.
          </div>
        ) : sessions.length ? (
          <div className="session-grid">
            {sessions.slice(0, 6).map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        ) : (
          <div className="empty-state compact-empty">
            <h2>Belum ada sesi terbuka</h2>
            <p>Jadilah pembeli pertama dan buka pesanan untuk rekan kerja.</p>
            <Link className="secondary-button" href="/sessions/new">
              Buat sesi pertama
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
