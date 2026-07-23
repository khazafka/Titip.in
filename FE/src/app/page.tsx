import Link from "next/link";

export default function Home() {
  return (
    <main className="landing">
      <nav className="site-nav" aria-label="Navigasi utama">
        <a className="brand" href="#top" aria-label="TitipTin beranda">
          <span className="brand-mark" aria-hidden="true">
            T
          </span>
          <span>TitipTin</span>
        </a>
        <div className="nav-actions">
          <Link className="nav-login" href="/login">
            Masuk
          </Link>
          <Link className="primary-button nav-register" href="/register">
            Buat akun
          </Link>
        </div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Titip makanan kantor, lebih tertata</p>
          <h1>TitipTin</h1>
          <p className="hero-lead">
            Fondasi aman untuk mengelola sesi titip, pesanan, pembayaran, dan
            rekonsiliasi dalam satu alur yang dapat ditelusuri.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" href="/register">
              Mulai sekarang
            </Link>
            <Link className="secondary-button" href="/login">
              Saya sudah punya akun
            </Link>
          </div>
          <div className="phase-notice" role="status">
            <span className="phase-notice-dot" aria-hidden="true" />
            <div>
              <strong>Fondasi akun tersedia</strong>
              <p>
                Registrasi, login, profil, dan batas akses dasar telah
                diimplementasikan dengan Supabase; fitur sesi masih menyusul.
              </p>
            </div>
          </div>
        </div>

        <div className="workflow-card" aria-label="Alur kerja TitipTin">
          <div className="workflow-card-header">
            <span>Alur utama</span>
            <span className="workflow-status">Fondasi aktif</span>
          </div>
          <ol className="workflow-list">
            <li>
              <span>01</span>
              <div>
                <strong>Buat sesi titip</strong>
                <p>Tentukan tujuan, tenggat, dan instruksi pembayaran.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>Kumpulkan pesanan</strong>
                <p>Rekan kerja menambahkan item sebelum sesi ditutup.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Selesaikan dan rekonsiliasi</strong>
                <p>Catat harga akhir, pengantaran, dan status pembayaran.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="principles" aria-labelledby="principles-heading">
        <div>
          <p className="section-kicker">Prinsip implementasi</p>
          <h2 id="principles-heading">Dibangun dari fondasi yang benar</h2>
        </div>
        <div className="principle-grid">
          <article>
            <span aria-hidden="true">01</span>
            <h3>Privat sejak awal</h3>
            <p>
              Bukti pembayaran tetap privat dan akses data akan dibatasi
              melalui kebijakan Row-Level Security.
            </p>
          </article>
          <article>
            <span aria-hidden="true">02</span>
            <h3>Data nyata</h3>
            <p>
              Tidak ada fitur yang dianggap selesai hanya dengan mock data
              atau tampilan tanpa perilaku backend.
            </p>
          </article>
          <article>
            <span aria-hidden="true">03</span>
            <h3>AI tetap opsional</h3>
            <p>
              Entri pesanan manual akan selalu tersedia dan data sensitif
              tidak pernah dikirim ke model AI.
            </p>
          </article>
        </div>
      </section>

      <footer>
        <span>TitipTin</span>
        <span>Fondasi autentikasi · 23 Juli 2026</span>
      </footer>
    </main>
  );
}
