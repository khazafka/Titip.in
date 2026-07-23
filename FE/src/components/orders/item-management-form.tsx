"use client";

import { useActionState, useState } from "react";

import {
  INITIAL_WORKFLOW_STATE,
  type WorkflowActionState,
} from "@/features/sessions/action-handlers";
import type {
  OrderItem,
  SessionStatus,
} from "@/features/sessions/types";

type WorkflowAction = (
  previousState: WorkflowActionState,
  formData: FormData,
) => Promise<WorkflowActionState>;

export function ItemManagementForm({
  action,
  item,
  paymentLocked = false,
  sessionId,
}: {
  action: WorkflowAction;
  item: OrderItem;
  paymentLocked?: boolean;
  sessionId: string;
}) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_WORKFLOW_STATE,
  );
  const [targetStatus, setTargetStatus] = useState<
    "PURCHASED" | "UNAVAILABLE" | "DELIVERED"
  >(
    item.status === "DELIVERED"
      ? "DELIVERED"
      : item.status === "UNAVAILABLE"
        ? "UNAVAILABLE"
        : "PURCHASED",
  );

  if (item.status === "CANCELLED") {
    return <p className="muted-copy">Item dibatalkan oleh pemesan.</p>;
  }

  return (
    <form action={formAction} className="item-management-form">
      <input name="itemId" type="hidden" value={item.id} />
      <input name="sessionId" type="hidden" value={sessionId} />
      <div className="form-field">
        <label htmlFor={`item-status-${item.id}`}>Hasil pembelian</label>
        <select
          disabled={item.status === "DELIVERED"}
          id={`item-status-${item.id}`}
          name="targetStatus"
          onChange={(event) =>
            setTargetStatus(
              event.target.value as
                | "PURCHASED"
                | "UNAVAILABLE"
                | "DELIVERED",
            )
          }
          value={targetStatus}
        >
          <option value="PURCHASED">Dibeli</option>
          {!paymentLocked ? (
            <option value="UNAVAILABLE">Tidak tersedia</option>
          ) : null}
          {item.status === "PURCHASED" ||
          item.status === "DELIVERED" ? (
            <option value="DELIVERED">Sudah diserahkan</option>
          ) : null}
        </select>
      </div>
      {targetStatus !== "UNAVAILABLE" ? (
        <div className="form-field">
          <label htmlFor={`final-price-${item.id}`}>
            Harga akhir per item
          </label>
          <input
            defaultValue={item.finalUnitPrice ?? ""}
            disabled={item.status === "DELIVERED" || paymentLocked}
            id={`final-price-${item.id}`}
            inputMode="numeric"
            min={0}
            name="finalUnitPrice"
            placeholder="Contoh: 18000"
            required={targetStatus === "DELIVERED"}
            type="number"
          />
          {paymentLocked ? (
            <input
              name="finalUnitPrice"
              type="hidden"
              value={item.finalUnitPrice ?? ""}
            />
          ) : null}
        </div>
      ) : (
        <input name="finalUnitPrice" type="hidden" value="" />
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
      {paymentLocked ? (
        <p className="muted-copy">
          Nominal dikunci selama bukti ditinjau atau sudah lunas.
        </p>
      ) : null}
      {item.status !== "DELIVERED" ? (
        <button className="secondary-button" disabled={pending} type="submit">
          {pending ? "Menyimpan…" : "Simpan hasil"}
        </button>
      ) : (
        <span className="status-pill status-delivered">Sudah diserahkan</span>
      )}
    </form>
  );
}

function TransitionButton({
  action,
  label,
  sessionId,
  targetStatus,
  danger = false,
}: {
  action: WorkflowAction;
  label: string;
  sessionId: string;
  targetStatus: "CLOSED" | "SHOPPING" | "COMPLETED" | "CANCELLED";
  danger?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_WORKFLOW_STATE,
  );

  return (
    <form action={formAction} className="transition-form">
      <input name="sessionId" type="hidden" value={sessionId} />
      <input name="targetStatus" type="hidden" value={targetStatus} />
      <button
        className={
          danger ? "secondary-button danger-button" : "primary-button"
        }
        disabled={pending}
        type="submit"
      >
        {pending ? "Memproses…" : label}
      </button>
      {state.status === "error" && state.message ? (
        <span className="field-error" role="alert">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}

export function SessionTransitionControls({
  action,
  sessionId,
  status,
}: {
  action: WorkflowAction;
  sessionId: string;
  status: SessionStatus;
}) {
  if (status === "COMPLETED" || status === "CANCELLED") {
    return null;
  }

  const primary =
    status === "OPEN"
      ? { label: "Tutup pesanan", target: "CLOSED" as const }
      : status === "CLOSED"
        ? { label: "Mulai belanja", target: "SHOPPING" as const }
        : { label: "Selesaikan sesi", target: "COMPLETED" as const };

  return (
    <div className="transition-controls">
      <TransitionButton
        action={action}
        label={primary.label}
        sessionId={sessionId}
        targetStatus={primary.target}
      />
      <TransitionButton
        action={action}
        danger
        label="Batalkan sesi"
        sessionId={sessionId}
        targetStatus="CANCELLED"
      />
    </div>
  );
}
