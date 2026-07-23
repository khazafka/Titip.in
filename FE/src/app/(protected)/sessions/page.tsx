import Link from "next/link";

import { SessionCard } from "@/components/sessions/session-card";
import { getActiveSessions } from "@/features/sessions/queries";
import { getWorkflowServerContext } from "@/features/sessions/server-context";

export default async function SessionsPage() {
  const { supabase, userId } = await getWorkflowServerContext();

  if (!userId) {
    return null;
  }

  const result = await getActiveSessions(supabase, userId);

  return (
    <main className="app-main">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Sesi aktif</p>
          <h1>Pesanan yang masih terbuka</h1>
          <p>
            Hanya sesi berstatus terbuka dengan batas pesanan yang belum lewat
            yang ditampilkan.
          </p>
        </div>
        <Link className="primary-button" href="/sessions/new">
          Buat sesi titip
        </Link>
      </section>

      {!result.ok ? (
        <div className="empty-state" role="alert">
          <h2>Sesi belum dapat dimuat</h2>
          <p>Coba muat ulang halaman beberapa saat lagi.</p>
        </div>
      ) : result.sessions.length ? (
        <div className="session-grid">
          {result.sessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>Belum ada sesi aktif</h2>
          <p>Buka sesi baru agar rekan kerja dapat mulai memesan.</p>
          <Link className="secondary-button" href="/sessions/new">
            Buat sesi
          </Link>
        </div>
      )}
    </main>
  );
}
