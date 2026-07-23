import {
  INITIAL_WORKFLOW_STATE,
  workflowDatabaseFailure,
  workflowValidationFailure,
  type WorkflowHandlerResult,
  type WorkflowRpcClient,
} from "@/features/sessions/action-handlers";

import {
  cancelOrderSchema,
  itemManagementSchema,
  orderSubmissionSchema,
} from "./schemas";

function authFailure(): WorkflowHandlerResult {
  return {
    state: {
      status: "error",
      message: "Sesi masuk berakhir. Silakan masuk kembali.",
      fieldErrors: {},
    },
  };
}

export async function saveOrderWithClient(
  client: WorkflowRpcClient,
  userId: string | null,
  formData: FormData,
): Promise<WorkflowHandlerResult> {
  if (!userId) {
    return authFailure();
  }

  const parsed = orderSubmissionSchema.safeParse({
    sessionId: formData.get("sessionId"),
    items: formData.get("items"),
  });

  if (!parsed.success) {
    return workflowValidationFailure(parsed.error);
  }

  const { data, error } = await client.rpc("upsert_titip_order", {
    p_session_id: parsed.data.sessionId,
    p_items: parsed.data.items,
  });

  if (error || typeof data !== "string") {
    return workflowDatabaseFailure(error);
  }

  return {
    state: {
      status: "success",
      message: "Pesanan berhasil disimpan.",
      fieldErrors: {},
    },
    sessionId: parsed.data.sessionId,
    orderId: data,
  };
}

export async function cancelOrderWithClient(
  client: WorkflowRpcClient,
  userId: string | null,
  formData: FormData,
): Promise<WorkflowHandlerResult> {
  if (!userId) {
    return authFailure();
  }

  const parsed = cancelOrderSchema.safeParse({
    orderId: formData.get("orderId"),
    sessionId: formData.get("sessionId"),
  });

  if (!parsed.success) {
    return workflowValidationFailure(parsed.error);
  }

  const { error } = await client.rpc("cancel_titip_order", {
    p_order_id: parsed.data.orderId,
  });

  if (error) {
    return workflowDatabaseFailure(error);
  }

  return {
    state: {
      ...INITIAL_WORKFLOW_STATE,
      status: "success",
      message: "Pesanan berhasil dibatalkan.",
    },
    sessionId: parsed.data.sessionId,
    orderId: parsed.data.orderId,
  };
}

export async function updateItemWithClient(
  client: WorkflowRpcClient,
  userId: string | null,
  formData: FormData,
): Promise<WorkflowHandlerResult> {
  if (!userId) {
    return authFailure();
  }

  const parsed = itemManagementSchema.safeParse({
    itemId: formData.get("itemId"),
    sessionId: formData.get("sessionId"),
    targetStatus: formData.get("targetStatus"),
    finalUnitPrice: formData.get("finalUnitPrice"),
  });

  if (!parsed.success) {
    return workflowValidationFailure(parsed.error);
  }

  const { error } = await client.rpc("update_titip_item", {
    p_item_id: parsed.data.itemId,
    p_target_status: parsed.data.targetStatus,
    p_final_unit_price: parsed.data.finalUnitPrice,
  });

  if (error) {
    return workflowDatabaseFailure(error);
  }

  return {
    state: {
      status: "success",
      message: "Item berhasil diperbarui.",
      fieldErrors: {},
    },
    sessionId: parsed.data.sessionId,
  };
}
