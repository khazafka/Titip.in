import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { PaymentProofForm } from "@/components/payments/payment-proof-form";
import { uploadPaymentProofAction } from "@/features/payments/actions";
import { paymentStatusLabel } from "@/features/payments/presentation";
import {
  currencyFormatter,
  dateTimeFormatter,
  itemStatusLabel,
  orderStatusLabel,
  sessionStatusLabel,
} from "@/features/sessions/presentation";
import {
  getSessionDetail,
  isActiveSession,
} from "@/features/sessions/queries";
import { getWorkflowServerContext } from "@/features/sessions/server-context";

type SessionPageProps = {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SessionDetailPage({
  params,
  searchParams,
}: SessionPageProps) {
  const { sessionId } = await params;
  const query = await searchParams;

  if (!z.uuid().safeParse(sessionId).success) {
    notFound();
  }

  const { supabase, userId } = await getWorkflowServerContext();
  if (!userId) {
    return null;
  }

  const result = await getSessionDetail(supabase, userId, sessionId);
  if (!result.ok) {
    if (result.reason === "missing") {
      notFound();
    }

    return (
      <main className="app-main">
        <section className="empty-state" role="alert">
          <h1>Sesi belum dapat dimuat</h1>
          <p>Coba muat ulang halaman beberapa saat lagi.</p>
        </section>
      </main>
    );
  }

  const session = result.session;
  const active = isActiveSession(session);
  const currentOrder = session.currentUserOrder;
  const canEditOrder =
    active && (!currentOrder || currentOrder.status === "REQUESTED");
  const successMessage =
    query.created === "1"
      ? "Sesi berhasil dibuat dan sudah terlihat oleh rekan kerja."
      : query.order === "saved"
        ? "Pesanan berhasil disimpan."
        : query.order === "cancelled"
          ? "Pesanan berhasil dibatalkan."
          : null;

  return (
    <main className="app-main">
      <Link className="back-link" href="/sessions">
        ← Kembali ke sesi aktif
      </Link>

      {successMessage ? (
        <div className="form-alert form-alert-success" role="status">
          {successMessage}
        </div>
      ) : null}

      <section className="session-detail-hero">
        <div>
          <div className="session-card-heading">
            <span
              className={`status-pill status-${session.status.toLowerCase()}`}
            >
              {sessionStatusLabel[session.status]}
            </span>
            {session.isOwned ? (
              <span className="owner-pill">Anda pembeli</span>
            ) : null}
          </div>
          <p className="eyebrow">Detail sesi</p>
          <h1>{session.destination}</h1>
          <p>{session.description ?? "Tanpa deskripsi tambahan."}</p>
        </div>
        <div className="session-detail-actions">
          {session.isOwned ? (
            <Link
              className="primary-button"
              href={`/sessions/${session.id}/manage`}
            >
              Kelola sesi
            </Link>
          ) : null}
          {canEditOrder ? (
            <Link
              className={session.isOwned ? "secondary-button" : "primary-button"}
              href={`/sessions/${session.id}/order`}
            >
              {currentOrder ? "Edit pesanan saya" : "Titip pesanan"}
            </Link>
          ) : null}
        </div>
      </section>

      <section className="detail-grid">
        <article className="info-card">
          <p className="section-kicker">Ringkasan</p>
          <dl className="detail-list">
            <div>
              <dt>Pembeli</dt>
              <dd>{session.buyerName}</dd>
            </div>
            <div>
              <dt>Batas pesanan</dt>
              <dd>
                {dateTimeFormatter.format(new Date(session.orderDeadline))}
              </dd>
            </div>
            <div>
              <dt>Perkiraan berangkat</dt>
              <dd>
                {session.estimatedDepartureAt
                  ? dateTimeFormatter.format(
                      new Date(session.estimatedDepartureAt),
                    )
                  : "Belum ditentukan"}
              </dd>
            </div>
            <div>
              <dt>Pembayaran (disamarkan)</dt>
              <dd>{session.maskedAccount}</dd>
            </div>
          </dl>
        </article>

        <article className="info-card">
          <p className="section-kicker">Pesanan saya</p>
          {currentOrder ? (
            <>
              <div className="order-summary-heading">
                <strong>{orderStatusLabel[currentOrder.status]}</strong>
                <span>{currencyFormatter.format(currentOrder.total)}</span>
              </div>
              <ul className="plain-list">
                {currentOrder.items.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>
                        {item.quantity}× {item.name}
                      </strong>
                      <small>{itemStatusLabel[item.status]}</small>
                    </div>
                    <span>{currencyFormatter.format(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="inline-empty">
              <p>Anda belum mengirim pesanan di sesi ini.</p>
              {active ? (
                <Link
                  className="secondary-button"
                  href={`/sessions/${session.id}/order`}
                >
                  Tambah pesanan
                </Link>
              ) : null}
            </div>
          )}
        </article>
      </section>

      {currentOrder && currentOrder.total > 0 ? (
        <section className="content-section payment-instructions-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Pembayaran pesanan saya</p>
              <h2>Instruksi dan bukti pembayaran</h2>
            </div>
            <span
              className={`status-pill payment-${currentOrder.paymentStatus.toLowerCase()}`}
            >
              {paymentStatusLabel[currentOrder.paymentStatus]}
            </span>
          </div>

          <div className="payment-workflow-grid">
            <article className="payment-instructions-card">
              <p className="sensitive-section-label">
                Detail lengkap hanya di bagian pembayaran
              </p>
              <dl className="detail-list">
                <div>
                  <dt>Jumlah yang harus dibayar</dt>
                  <dd className="payment-amount">
                    {currencyFormatter.format(currentOrder.total)}
                  </dd>
                </div>
                <div>
                  <dt>Penyedia</dt>
                  <dd>{session.paymentProvider}</dd>
                </div>
                <div>
                  <dt>Nomor rekening</dt>
                  <dd className="account-number">
                    {session.paymentAccountNumber}
                  </dd>
                </div>
                <div>
                  <dt>Atas nama</dt>
                  <dd>{session.paymentAccountHolder}</dd>
                </div>
              </dl>
            </article>

            <article className="payment-upload-card">
              <h3>
                {currentOrder.paymentStatus === "PROOF_REJECTED"
                  ? "Ganti bukti pembayaran"
                  : "Bukti pembayaran"}
              </h3>
              {currentOrder.paymentStatus === "UNPAID" ||
              currentOrder.paymentStatus === "PROOF_REJECTED" ? (
                <PaymentProofForm
                  action={uploadPaymentProofAction}
                  orderId={currentOrder.id}
                  paymentStatus={currentOrder.paymentStatus}
                  rejectionReason={currentOrder.paymentRejectionReason}
                />
              ) : (
                <p className="muted-copy">
                  {currentOrder.paymentStatus === "PAID"
                    ? "Pembeli telah mengonfirmasi pembayaran ini."
                    : "Bukti sudah terkirim. Tunggu pembeli meninjau sebelum mengirim bukti lain."}
                </p>
              )}
            </article>
          </div>
        </section>
      ) : null}

      {session.isOwned ? (
        <section className="content-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Ringkasan pembeli</p>
              <h2>{session.orders.length} pesanan masuk</h2>
            </div>
            <strong>{currencyFormatter.format(session.grandTotal)}</strong>
          </div>
          {session.orders.length ? (
            <div className="order-card-grid">
              {session.orders.map((order) => (
                <article className="order-card" key={order.id}>
                  <div className="order-summary-heading">
                    <strong>{order.requesterName}</strong>
                    <span>{orderStatusLabel[order.status]}</span>
                  </div>
                  <p>
                    {order.items.length} item ·{" "}
                    {currencyFormatter.format(order.total)}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state compact-empty">
              <h2>Belum ada pesanan</h2>
              <p>Pesanan rekan kerja akan muncul di sini.</p>
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
}
