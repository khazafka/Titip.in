"use client";

export default function SessionsError({ reset }: { reset: () => void }) {
  return (
    <main className="app-main">
      <section className="empty-state" role="alert">
        <p className="eyebrow">Terjadi gangguan</p>
        <h1>Halaman sesi belum dapat dibuka</h1>
        <p>Coba lagi tanpa meninggalkan halaman ini.</p>
        <button className="primary-button" onClick={reset} type="button">
          Coba lagi
        </button>
      </section>
    </main>
  );
}
