"use client";

import { useActionState, useState } from "react";

import {
  INITIAL_WORKFLOW_STATE,
  type WorkflowActionState,
} from "@/features/sessions/action-handlers";
import { maskAccountNumber } from "@/features/sessions/queries";

export type PaymentAccountOption = {
  id: string;
  provider: string;
  accountNumber: string;
  accountHolder: string;
  isDefault: boolean;
};

type SessionFormProps = {
  accounts: PaymentAccountOption[];
  action: (
    previousState: WorkflowActionState,
    formData: FormData,
  ) => Promise<WorkflowActionState>;
};

function FieldError({
  errors,
  id,
}: {
  errors: string[] | undefined;
  id: string;
}) {
  return errors?.length ? (
    <span className="field-error" id={id}>
      {errors[0]}
    </span>
  ) : null;
}

export function SessionForm({ accounts, action }: SessionFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_WORKFLOW_STATE,
  );
  const [paymentSource, setPaymentSource] = useState<"saved" | "override">(
    accounts.length > 0 ? "saved" : "override",
  );
  const defaultAccount =
    accounts.find((account) => account.isDefault) ?? accounts[0];

  return (
    <form action={formAction} className="workflow-form" noValidate>
      <div className="form-field">
        <label htmlFor="session-destination">Tujuan pembelian</label>
        <input
          aria-describedby="session-destination-error"
          aria-invalid={Boolean(state.fieldErrors.destination)}
          id="session-destination"
          maxLength={150}
          name="destination"
          placeholder="Contoh: Kantin Selatan"
          required
        />
        <FieldError
          errors={state.fieldErrors.destination}
          id="session-destination-error"
        />
      </div>

      <div className="form-field">
        <label htmlFor="session-description">Deskripsi (opsional)</label>
        <textarea
          aria-describedby="session-description-error"
          aria-invalid={Boolean(state.fieldErrors.description)}
          id="session-description"
          maxLength={500}
          name="description"
          placeholder="Informasi tambahan untuk rekan kerja"
          rows={3}
        />
        <FieldError
          errors={state.fieldErrors.description}
          id="session-description-error"
        />
      </div>

      <div className="workflow-form-grid">
        <div className="form-field">
          <label htmlFor="session-deadline">Batas pesanan</label>
          <input
            aria-describedby="session-deadline-error"
            aria-invalid={Boolean(state.fieldErrors.orderDeadline)}
            id="session-deadline"
            name="orderDeadline"
            required
            type="datetime-local"
          />
          <FieldError
            errors={state.fieldErrors.orderDeadline}
            id="session-deadline-error"
          />
        </div>

        <div className="form-field">
          <label htmlFor="session-departure">
            Perkiraan berangkat (opsional)
          </label>
          <input
            aria-describedby="session-departure-error"
            aria-invalid={Boolean(state.fieldErrors.estimatedDepartureAt)}
            id="session-departure"
            name="estimatedDepartureAt"
            type="datetime-local"
          />
          <FieldError
            errors={state.fieldErrors.estimatedDepartureAt}
            id="session-departure-error"
          />
        </div>
      </div>

      <fieldset className="payment-source">
        <legend>Instruksi pembayaran</legend>
        {accounts.length > 0 ? (
          <label className="choice-card">
            <input
              checked={paymentSource === "saved"}
              name="paymentSource"
              onChange={() => setPaymentSource("saved")}
              type="radio"
              value="saved"
            />
            <span>
              <strong>Rekening tersimpan</strong>
              <small>Salin rekening milik Anda ke snapshot sesi.</small>
            </span>
          </label>
        ) : null}
        <label className="choice-card">
          <input
            checked={paymentSource === "override"}
            name="paymentSource"
            onChange={() => setPaymentSource("override")}
            type="radio"
            value="override"
          />
          <span>
            <strong>Detail khusus sesi</strong>
            <small>Gunakan instruksi pembayaran hanya untuk sesi ini.</small>
          </span>
        </label>
      </fieldset>

      {paymentSource === "saved" ? (
        <div className="form-field">
          <label htmlFor="session-account">Pilih rekening tersimpan</label>
          <select
            defaultValue={defaultAccount?.id}
            id="session-account"
            name="paymentAccountId"
            required
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.provider} {maskAccountNumber(account.accountNumber)} ·{" "}
                {account.accountHolder}
              </option>
            ))}
          </select>
          <FieldError
            errors={state.fieldErrors.paymentAccountId}
            id="session-account-error"
          />
        </div>
      ) : (
        <div className="payment-override-grid">
          <input name="paymentAccountId" type="hidden" value="" />
          <div className="form-field">
            <label htmlFor="session-provider">Penyedia pembayaran</label>
            <input
              id="session-provider"
              maxLength={50}
              name="paymentProvider"
              placeholder="BCA, GoPay, atau lainnya"
              required
            />
            <FieldError
              errors={state.fieldErrors.paymentProvider}
              id="session-provider-error"
            />
          </div>
          <div className="form-field">
            <label htmlFor="session-account-number">Nomor rekening</label>
            <input
              autoComplete="off"
              id="session-account-number"
              maxLength={50}
              name="paymentAccountNumber"
              required
            />
            <FieldError
              errors={state.fieldErrors.paymentAccountNumber}
              id="session-account-number-error"
            />
          </div>
          <div className="form-field payment-holder-field">
            <label htmlFor="session-account-holder">
              Nama pemilik rekening
            </label>
            <input
              id="session-account-holder"
              maxLength={100}
              name="paymentAccountHolder"
              required
            />
            <FieldError
              errors={state.fieldErrors.paymentAccountHolder}
              id="session-account-holder-error"
            />
          </div>
        </div>
      )}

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

      <button className="primary-button" disabled={pending} type="submit">
        {pending ? "Membuat sesi…" : "Buat sesi titip"}
      </button>
    </form>
  );
}
