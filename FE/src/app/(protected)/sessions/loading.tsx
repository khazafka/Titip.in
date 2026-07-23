export default function SessionsLoading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="app-main"
    >
      <section className="page-heading">
        <div className="workflow-loading">
          <span className="loading-bar loading-bar-short" />
          <span className="loading-bar loading-bar-title" />
          <span className="loading-bar" />
        </div>
      </section>
      <div className="session-grid">
        {[1, 2, 3].map((item) => (
          <div className="session-card workflow-loading" key={item}>
            <span className="loading-bar loading-bar-short" />
            <span className="loading-bar loading-bar-title" />
            <span className="loading-bar" />
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat sesi aktif…</span>
    </main>
  );
}
