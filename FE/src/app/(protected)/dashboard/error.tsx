"use client";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="dashboard-shell">
      <section className="dashboard-card" role="alert">
        <p className="eyebrow">Terjadi gangguan</p>
        <h1>Dashboard belum dapat dibuka</h1>
        <p>Coba lagi tanpa meninggalkan halaman ini.</p>
        <button className="primary-button" onClick={reset} type="button">
          Coba lagi
        </button>
      </section>
    </main>
  );
}
