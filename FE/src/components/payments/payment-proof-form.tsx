"use client";

import { useActionState, useState } from "react";

import {
  INITIAL_PAYMENT_ACTION_STATE,
  type PaymentActionState,
} from "@/features/payments/action-handlers";
import { validatePaymentProofFile } from "@/features/payments/file-validation";
import type { PaymentStatus } from "@/features/payments/types";

type PaymentAction = (
  previousState: PaymentActionState,
  formData: FormData,
) => Promise<PaymentActionState>;

export function PaymentProofForm({
  action,
  orderId,
  paymentStatus,
  rejectionReason,
}: {
  action: PaymentAction;
  orderId: string;
  paymentStatus: PaymentStatus;
  rejectionReason: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_PAYMENT_ACTION_STATE,
  );
  const [clientError, setClientError] = useState<string | null>(null);
  const replacing = paymentStatus === "PROOF_REJECTED";

  return (
    <form action={formAction} className="payment-proof-form">
      <input name="orderId" type="hidden" value={orderId} />

      {replacing && rejectionReason ? (
        <div className="form-alert form-alert-error" role="alert">
          <strong>Alasan penolakan</strong>
          <span>{rejectionReason}</span>
        </div>
      ) : null}

      <div className="form-field">
        <label htmlFor={`payment-proof-${orderId}`}>Bukti pembayaran</label>
        <input
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          aria-describedby={`payment-proof-help-${orderId}`}
          id={`payment-proof-${orderId}`}
          name="proof"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            setClientError(
              file ? validatePaymentProofFile(file) : "Pilih file bukti.",
            );
          }}
          required
          type="file"
        />
        <small id={`payment-proof-help-${orderId}`}>
          JPG, JPEG, PNG, atau WebP; maksimal 5 MB.
        </small>
      </div>

      <p className="sensitive-upload-warning">
        Potong informasi sensitif yang tidak berkaitan sebelum mengunggah.
      </p>

      {clientError ? (
        <div className="form-alert form-alert-error" role="alert">
          {clientError}
        </div>
      ) : null}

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

      <button
        className="primary-button"
        disabled={pending || Boolean(clientError)}
        type="submit"
      >
        {pending
          ? "Mengunggahâ€¦"
          : replacing
            ? "Ganti bukti"
            : "Kirim bukti"}
      </button>
    </form>
  );
}
