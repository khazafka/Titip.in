import { z } from "zod";

import { sessionSchema, transitionSessionSchema } from "./schemas";

type RpcError = {
  message?: string;
};

export type WorkflowRpcClient = {
  rpc(
    name: string,
    args: Record<string, unknown>,
  ): PromiseLike<{ data: unknown; error: RpcError | null }>;
};

export type WorkflowActionState = {
  status: "idle" | "error" | "success";
  message: string | null;
  fieldErrors: Record<string, string[]>;
};

export type WorkflowHandlerResult = {
  state: WorkflowActionState;
  sessionId?: string;
  orderId?: string;
};

export const INITIAL_WORKFLOW_STATE: WorkflowActionState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};

function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const flattened = z.flattenError(error).fieldErrors;

  return Object.fromEntries(
    Object.entries(flattened).filter(
      (entry): entry is [string, string[]] => entry[1] !== undefined,
    ),
  );
}

export function workflowValidationFailure(
  error: z.ZodError,
): WorkflowHandlerResult {
  return {
    state: {
      status: "error",
      message: "Periksa kembali data yang Anda masukkan.",
      fieldErrors: fieldErrors(error),
    },
  };
}

const DATABASE_MESSAGES: Record<string, string> = {
  AUTH_REQUIRED: "Sesi masuk berakhir. Silakan masuk kembali.",
  DEADLINE_MUST_BE_FUTURE:
    "Batas pesanan harus berada di masa mendatang.",
  DEADLINE_PASSED:
    "Batas pesanan telah lewat. Pesanan tidak dapat diubah.",
  FINAL_PRICE_REQUIRED:
    "Lengkapi harga akhir semua item yang dibeli terlebih dahulu.",
  FORBIDDEN: "Anda tidak memiliki izin untuk melakukan tindakan ini.",
  INVALID_FINAL_PRICE: "Harga akhir harus berupa bilangan bulat non-negatif.",
  INVALID_ITEM_STATUS: "Perubahan status item tidak valid.",
  INVALID_SESSION_TRANSITION: "Perubahan status sesi tidak valid.",
  ITEM_LOCKED: "Item yang sudah diserahkan tidak dapat diubah.",
  ITEM_NOT_FOUND: "Item tidak ditemukan atau tidak dapat diakses.",
  ITEM_NOT_PURCHASED: "Item harus dibeli sebelum dapat diserahkan.",
  ORDER_CANCELLED: "Pesanan yang sudah dibatalkan tidak dapat diubah.",
  ORDER_ITEMS_REQUIRED: "Tambahkan minimal satu item.",
  ORDER_LOCKED: "Pesanan tidak dapat diubah pada tahap ini.",
  ORDER_NOT_FOUND: "Pesanan tidak ditemukan atau tidak dapat diakses.",
  PAYMENT_ACCOUNT_INVALID:
    "Rekening tersimpan tidak ditemukan atau tidak dapat digunakan.",
  PAYMENT_DETAILS_REQUIRED: "Lengkapi seluruh detail pembayaran sesi.",
  PAYMENT_SOURCE_CONFLICT: "Pilih satu sumber detail pembayaran.",
  SESSION_NOT_FOUND: "Sesi tidak ditemukan atau tidak dapat diakses.",
  SESSION_NOT_OPEN: "Sesi sudah ditutup. Pesanan tidak dapat diubah.",
  SESSION_NOT_SHOPPING: "Pengelolaan item hanya tersedia saat berbelanja.",
  UNRESOLVED_ITEMS:
    "Tentukan hasil pembelian untuk semua item sebelum menyelesaikan sesi.",
};

export function workflowDatabaseFailure(
  error: RpcError | null,
): WorkflowHandlerResult {
  const rawMessage = error?.message ?? "";
  const matchedCode = Object.keys(DATABASE_MESSAGES).find((code) =>
    rawMessage.includes(code),
  );

  return {
    state: {
      status: "error",
      message: matchedCode
        ? DATABASE_MESSAGES[matchedCode]
        : "Terjadi gangguan saat menyimpan perubahan. Coba lagi.",
      fieldErrors: {},
    },
  };
}

function authFailure(): WorkflowHandlerResult {
  return {
    state: {
      status: "error",
      message: "Sesi masuk berakhir. Silakan masuk kembali.",
      fieldErrors: {},
    },
  };
}

export async function createSessionWithClient(
  client: WorkflowRpcClient,
  userId: string | null,
  formData: FormData,
): Promise<WorkflowHandlerResult> {
  if (!userId) {
    return authFailure();
  }

  const parsed = sessionSchema.safeParse({
    destination: formData.get("destination"),
    description: formData.get("description"),
    orderDeadline: formData.get("orderDeadline"),
    estimatedDepartureAt: formData.get("estimatedDepartureAt"),
    paymentSource: formData.get("paymentSource"),
    paymentAccountId: formData.get("paymentAccountId"),
    paymentProvider: formData.get("paymentProvider"),
    paymentAccountNumber: formData.get("paymentAccountNumber"),
    paymentAccountHolder: formData.get("paymentAccountHolder"),
  });

  if (!parsed.success) {
    return workflowValidationFailure(parsed.error);
  }

  const { data, error } = await client.rpc("create_titip_session", {
    p_destination: parsed.data.destination,
    p_description: parsed.data.description,
    p_order_deadline: parsed.data.orderDeadline,
    p_estimated_departure_at: parsed.data.estimatedDepartureAt,
    p_payment_account_id: parsed.data.paymentAccountId,
    p_payment_provider: parsed.data.paymentProvider,
    p_payment_account_number: parsed.data.paymentAccountNumber,
    p_payment_account_holder: parsed.data.paymentAccountHolder,
  });

  if (error || typeof data !== "string") {
    return workflowDatabaseFailure(error);
  }

  return {
    state: {
      status: "success",
      message: "Sesi titip berhasil dibuat.",
      fieldErrors: {},
    },
    sessionId: data,
  };
}

export async function transitionSessionWithClient(
  client: WorkflowRpcClient,
  userId: string | null,
  formData: FormData,
): Promise<WorkflowHandlerResult> {
  if (!userId) {
    return authFailure();
  }

  const parsed = transitionSessionSchema.safeParse({
    sessionId: formData.get("sessionId"),
    targetStatus: formData.get("targetStatus"),
  });

  if (!parsed.success) {
    return workflowValidationFailure(parsed.error);
  }

  const { error } = await client.rpc("transition_titip_session", {
    p_session_id: parsed.data.sessionId,
    p_target_status: parsed.data.targetStatus,
  });

  if (error) {
    return workflowDatabaseFailure(error);
  }

  return {
    state: {
      status: "success",
      message: "Status sesi berhasil diperbarui.",
      fieldErrors: {},
    },
    sessionId: parsed.data.sessionId,
  };
}
