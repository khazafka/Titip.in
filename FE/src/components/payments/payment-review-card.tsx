"use client";

import { useActionState, useEffect, useState, useTransition } from "react";

import {
  INITIAL_PAYMENT_ACTION_STATE,
  type PaymentActionState,
  type PaymentProofUrlResult,
} from "@/features/payments/action-handlers";
import { paymentStatusLabel } from "@/features/payments/presentation";
import type { PaymentStatus } from "@/features/payments/types";
import { currencyFormatter } from "@/features/sessions/presentation";

type PaymentAction = (
  previousState: PaymentActionState,
  formData: FormData,
) => Promise<PaymentActionState>;

export function PaymentReviewCard({
  action,
  amountOwed,
  getProofUrl,
  orderId,
  paymentStatus,
  requesterName,
}: {
  action: PaymentAction;
  amountOwed: number;
  getProofUrl: (orderId: string) => Promise<PaymentProofUrlResult>;
  orderId: string;
  paymentStatus: PaymentStatus;
  requesterName: string;
}) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_PAYMENT_ACTION_STATE,
  );
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const [loadingProof, startLoadingProof] = useTransition();

  useEffect(() => {
    if (!proofUrl) {
      return;
    }

    const timer = window.setTimeout(() => setProofUrl(null), 55_000);
    return () => window.clearTimeout(timer);
  }, [proofUrl]);

  function loadProof() {
    setProofError(null);
    startLoadingProof(async () => {
      const result = await getProofUrl(orderId);
      if (result.ok) {
        setProofUrl(result.url);
      } else {
        setProofError(result.message);
      }
    });
  }

  return (
    <article className="payment-review-card">
      <header>
        <div>
          <h3>{requesterName}</h3>
          <span
            className={`status-pill payment-${paymentStatus.toLowerCase()}`}
          >
            {paymentStatusLabel[paymentStatus]}
          </span>
        </div>
        <strong>{currencyFormatter.format(amountOwed)}</strong>
      </header>

      {paymentStatus === "PROOF_SUBMITTED" ? (
        <>
          <button
            className="secondary-button"
            disabled={loadingProof}
            onClick={loadProof}
            type="button"
          >
            {loadingProof ? "Memuat buktiâ€¦" : "Lihat bukti (60 detik)"}
          </button>

          {proofError ? (
            <div className="form-alert form-alert-error" role="alert">
              {proofError}
            </div>
          ) : null}

          {proofUrl ? (
            <div className="proof-preview">
              {/* A signed private URL cannot be known at build time. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={`Bukti pembayaran ${requesterName}`} src={proofUrl} />
              <small>Tautan otomatis dibersihkan dari layar sebelum kedaluwarsa.</small>
            </div>
          ) : null}

          <form action={formAction} className="payment-review-form">
            <input name="orderId" type="hidden" value={orderId} />
            <div className="form-field">
              <label htmlFor={`rejection-reason-${orderId}`}>
                Alasan penolakan
              </label>
              <textarea
                id={`rejection-reason-${orderId}`}
                maxLength={500}
                name="rejectionReason"
                placeholder="Opsional, misalnya nominal atau rekening tidak sesuai"
                rows={3}
              />
            </div>
            {state.message ? (
              <div
                className={`form-alert ${
                  state.status === "error"
                    ? "form-alert-error"
                    : "form-alert-success"
                }`}
                role={state.status === "error" ? "alert" : "status"}
              >
                {state.message}
              </div>
            ) : null}
            <div className="payment-review-actions">
              <button
                className="primary-button"
                disabled={pending}
                name="decision"
                type="submit"
                value="CONFIRM"
              >
                Konfirmasi pembayaran
              </button>
              <button
                className="danger-button"
                disabled={pending}
                name="decision"
                type="submit"
                value="REJECT"
              >
                Tolak bukti
              </button>
            </div>
          </form>
        </>
      ) : (
        <p className="muted-copy">
          {paymentStatus === "PROOF_REJECTED"
            ? "Menunggu bukti pengganti dari pemesan."
            : paymentStatus === "PAID"
              ? "Pembayaran telah dikonfirmasi."
              : "Belum ada bukti untuk ditinjau."}
        </p>
      )}
    </article>
  );
}
