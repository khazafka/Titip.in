"use client";

import { useActionState, useState } from "react";

import {
  INITIAL_WORKFLOW_STATE,
  type WorkflowActionState,
} from "@/features/sessions/action-handlers";
import type { OrderItem } from "@/features/sessions/types";

type ItemDraft = {
  key: string;
  name: string;
  quantity: string;
  notes: string;
  estimatedUnitPrice: string;
};

type OrderFormProps = {
  action: (
    previousState: WorkflowActionState,
    formData: FormData,
  ) => Promise<WorkflowActionState>;
  cancelAction?: (
    previousState: WorkflowActionState,
    formData: FormData,
  ) => Promise<WorkflowActionState>;
  sessionId: string;
  existingOrder?: {
    id: string;
    items: OrderItem[];
  } | null;
};

async function inactiveCancelAction(
  state: WorkflowActionState,
): Promise<WorkflowActionState> {
  return state;
}

function emptyItem(key: string): ItemDraft {
  return {
    key,
    name: "",
    quantity: "1",
    notes: "",
    estimatedUnitPrice: "",
  };
}

export function OrderForm({
  action,
  cancelAction,
  sessionId,
  existingOrder = null,
}: OrderFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_WORKFLOW_STATE,
  );
  const [cancelState, cancelFormAction, cancelPending] = useActionState(
    cancelAction ?? inactiveCancelAction,
    INITIAL_WORKFLOW_STATE,
  );
  const [items, setItems] = useState<ItemDraft[]>(() =>
    existingOrder?.items.length
      ? existingOrder.items.map((item) => ({
          key: item.id,
          name: item.name,
          quantity: String(item.quantity),
          notes: item.notes ?? "",
          estimatedUnitPrice:
            item.estimatedUnitPrice === null
              ? ""
              : String(item.estimatedUnitPrice),
        }))
      : [emptyItem("item-1")],
  );

  function updateItem(
    key: string,
    field: keyof Omit<ItemDraft, "key">,
    value: string,
  ) {
    setItems((current) =>
      current.map((item) =>
        item.key === key ? { ...item, [field]: value } : item,
      ),
    );
  }

  const serializedItems = JSON.stringify(
    items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      notes: item.notes,
      estimatedUnitPrice: item.estimatedUnitPrice,
    })),
  );
  const visibleState =
    state.status !== "idle" ? state : cancelState;

  return (
    <div className="order-form-stack">
      <form action={formAction} className="workflow-form" noValidate>
        <input name="sessionId" type="hidden" value={sessionId} />
        <input name="items" type="hidden" value={serializedItems} />

        <div className="repeatable-items">
          {items.map((item, index) => (
            <fieldset className="item-editor" key={item.key}>
              <div className="item-editor-heading">
                <legend>Item {index + 1}</legend>
                {items.length > 1 ? (
                  <button
                    className="text-button danger-text"
                    onClick={() =>
                      setItems((current) =>
                        current.filter(
                          (currentItem) => currentItem.key !== item.key,
                        ),
                      )
                    }
                    type="button"
                  >
                    Hapus
                  </button>
                ) : null}
              </div>
              <div className="form-field">
                <label htmlFor={`item-name-${item.key}`}>Nama item</label>
                <input
                  id={`item-name-${item.key}`}
                  maxLength={100}
                  onChange={(event) =>
                    updateItem(item.key, "name", event.target.value)
                  }
                  required
                  value={item.name}
                />
              </div>
              <div className="item-editor-grid">
                <div className="form-field">
                  <label htmlFor={`item-quantity-${item.key}`}>Jumlah</label>
                  <input
                    id={`item-quantity-${item.key}`}
                    max={20}
                    min={1}
                    onChange={(event) =>
                      updateItem(item.key, "quantity", event.target.value)
                    }
                    required
                    type="number"
                    value={item.quantity}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor={`item-price-${item.key}`}>
                    Perkiraan harga satuan
                  </label>
                  <input
                    id={`item-price-${item.key}`}
                    inputMode="numeric"
                    min={0}
                    onChange={(event) =>
                      updateItem(
                        item.key,
                        "estimatedUnitPrice",
                        event.target.value,
                      )
                    }
                    placeholder="Opsional"
                    type="number"
                    value={item.estimatedUnitPrice}
                  />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor={`item-notes-${item.key}`}>
                  Catatan (opsional)
                </label>
                <textarea
                  id={`item-notes-${item.key}`}
                  maxLength={300}
                  onChange={(event) =>
                    updateItem(item.key, "notes", event.target.value)
                  }
                  rows={2}
                  value={item.notes}
                />
              </div>
            </fieldset>
          ))}
        </div>

        <button
          className="secondary-button add-item-button"
          onClick={() =>
            setItems((current) => [
              ...current,
              emptyItem(`item-${crypto.randomUUID()}`),
            ])
          }
          type="button"
        >
          Tambah item
        </button>

        {visibleState.message ? (
          <div
            className={`form-alert ${
              visibleState.status === "error"
                ? "form-alert-error"
                : "form-alert-success"
            }`}
            role={visibleState.status === "error" ? "alert" : "status"}
          >
            {visibleState.message}
          </div>
        ) : null}

        <button className="primary-button" disabled={pending} type="submit">
          {pending
            ? "Menyimpan…"
            : existingOrder
              ? "Perbarui pesanan"
              : "Kirim pesanan"}
        </button>
      </form>

      {existingOrder && cancelAction ? (
        <form action={cancelFormAction}>
          <input name="sessionId" type="hidden" value={sessionId} />
          <input name="orderId" type="hidden" value={existingOrder.id} />
          <button
            className="secondary-button danger-button"
            disabled={cancelPending}
            type="submit"
          >
            {cancelPending ? "Membatalkan…" : "Batalkan pesanan"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
