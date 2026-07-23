import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { OrderForm } from "@/components/orders/order-form";
import {
  cancelOrderAction,
  saveOrderAction,
} from "@/features/orders/actions";
import { dateTimeFormatter } from "@/features/sessions/presentation";
import {
  getSessionDetail,
  isActiveSession,
} from "@/features/sessions/queries";
import { getWorkflowServerContext } from "@/features/sessions/server-context";

export default async function SessionOrderPage({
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
  if (!result.ok) {
    notFound();
  }

  const session = result.session;
  const currentOrder = session.currentUserOrder;
  const editable =
    isActiveSession(session) &&
    (!currentOrder || currentOrder.status === "REQUESTED");

  return (
    <main className="app-main narrow-main">
      <Link className="back-link" href={`/sessions/${session.id}`}>
        ← Kembali ke detail sesi
      </Link>
      <section className="form-page-card">
        <div className="form-page-heading">
          <p className="eyebrow">Pesanan manual</p>
          <h1>{session.destination}</h1>
          <p>
            Batas pesanan{" "}
            {dateTimeFormatter.format(new Date(session.orderDeadline))}.
            Tambahkan semua makanan atau minuman sebelum mengirim.
          </p>
        </div>

        {!editable ? (
          <div className="form-alert form-alert-error" role="alert">
            {currentOrder?.status === "CANCELLED"
              ? "Pesanan ini sudah dibatalkan dan tidak dapat diaktifkan kembali."
              : "Sesi sudah ditutup atau batas pesanan telah lewat."}
          </div>
        ) : (
          <OrderForm
            action={saveOrderAction}
            cancelAction={currentOrder ? cancelOrderAction : undefined}
            existingOrder={currentOrder}
            sessionId={session.id}
          />
        )}
      </section>
    </main>
  );
}
