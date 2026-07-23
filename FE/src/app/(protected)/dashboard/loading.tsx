export default function DashboardLoading() {
  return (
    <main className="dashboard-shell" aria-busy="true" aria-live="polite">
      <section className="dashboard-card dashboard-loading">
        <span className="loading-bar loading-bar-short" />
        <span className="loading-bar loading-bar-title" />
        <span className="loading-bar" />
        <span className="loading-bar" />
        <span className="sr-only">Memuat profil Anda…</span>
      </section>
    </main>
  );
}
