import Link from "next/link";

import type { SessionSummary } from "@/features/sessions/types";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function SessionCard({ session }: { session: SessionSummary }) {
  return (
    <article className="session-card">
      <div className="session-card-heading">
        <span className="status-pill status-open">Terbuka</span>
        {session.isOwned ? (
          <span className="owner-pill">Sesi Anda</span>
        ) : null}
      </div>
      <h2>{session.destination}</h2>
      <p className="session-buyer">Pembeli: {session.buyerName}</p>
      {session.description ? <p>{session.description}</p> : null}
      <dl className="session-facts">
        <div>
          <dt>Batas pesanan</dt>
          <dd>{dateFormatter.format(new Date(session.orderDeadline))}</dd>
        </div>
        <div>
          <dt>Pembayaran</dt>
          <dd>{session.maskedAccount}</dd>
        </div>
      </dl>
      <Link className="secondary-button" href={`/sessions/${session.id}`}>
        Buka sesi
      </Link>
    </article>
  );
}
