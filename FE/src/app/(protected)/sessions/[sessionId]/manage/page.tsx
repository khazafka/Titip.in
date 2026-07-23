import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import {
  ItemManagementForm,
  SessionTransitionControls,
} from "@/components/orders/item-management-form";
import { updateItemAction } from "@/features/orders/actions";
import { transitionSessionAction } from "@/features/sessions/actions";
import {
  currencyFormatter,
  itemStatusLabel,
  orderStatusLabel,
  sessionStatusLabel,
} from "@/features/sessions/presentation";
import { getSessionDetail } from "@/features/sessions/queries";
import { getWorkflowServerContext } from "@/features/sessions/server-context";

export default async function SessionManagePage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  if (!z.uuid().safeParse(sessionId).success) {
    notFound();
  }

  const { supabase, userId } = await getWorkflowServerContext();
  if (!userId) {
    return null;
  }

  const result = await getSessionDetail(supabase, userId, sessionId);
  if (!result.ok || !result.session.isOwned) {
    notFound();
  }

  const session = result.session;

  return (
    <main className="app-main">
      <Link className="back-link" href={`/sessions/${session.id}`}>
        ← Kembali ke detail sesi
      </Link>

      <section className="manage-heading">
        <div>
          <p className="eyebrow">Panel pembeli</p>
          <h1>Kelola {session.destination}</h1>
          <p>
            Status saat ini:{" "}
            <strong>{sessionStatusLabel[session.status]}</strong>
          </p>
        </div>
        <SessionTransitionControls
          action={transitionSessionAction}
          sessionId={session.id}
          status={session.status}
        />
      </section>

      <section className="metric-grid">
        <article>
          <span>{session.orders.length}</span>
          <p>Pemesan</p>
        </article>
        <article>
          <span>
            {session.orders.reduce(
              (count, order) => count + order.items.length,
              0,
            )}
          </span>
          <p>Item mentah</p>
        </article>
        <article>
          <span className="metric-currency">
            {currencyFormatter.format(session.grandTotal)}
          </span>
          <p>Total akhir</p>
        </article>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Daftar mentah beratribusi</p>
            <h2>Pesanan per pemesan</h2>
          </div>
        </div>

        {session.orders.length ? (
          <div className="buyer-order-stack">
            {session.orders.map((order) => (
              <article className="buyer-order-card" key={order.id}>
                <header>
                  <div>
                    <h3>{order.requesterName}</h3>
                    <p>{orderStatusLabel[order.status]}</p>
                  </div>
                  <strong>{currencyFormatter.format(order.total)}</strong>
                </header>
                <div className="managed-item-list">
                  {order.items.map((item) => (
                    <section className="managed-item" key={item.id}>
                      <div className="managed-item-copy">
                        <div>
                          <span className="status-pill">
                            {itemStatusLabel[item.status]}
                          </span>
                          <h4>
                            {item.quantity}× {item.name}
                          </h4>
                        </div>
                        {item.notes ? <p>{item.notes}</p> : null}
                        <dl className="item-price-list">
                          <div>
                            <dt>Perkiraan</dt>
                            <dd>
                              {item.estimatedUnitPrice === null
                                ? "—"
                                : currencyFormatter.format(
                                    item.estimatedUnitPrice,
                                  )}
                            </dd>
                          </div>
                          <div>
                            <dt>Total akhir</dt>
                            <dd>
                              {currencyFormatter.format(item.lineTotal)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                      {session.status === "SHOPPING" ? (
                        <ItemManagementForm
                          action={updateItemAction}
                          item={item}
                          sessionId={session.id}
                        />
                      ) : null}
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state compact-empty">
            <h2>Belum ada pesanan</h2>
            <p>Tutup sesi setelah pesanan masuk atau batalkan bila perlu.</p>
          </div>
        )}
      </section>
    </main>
  );
}
