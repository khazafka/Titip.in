import { z } from "zod";

import {
  validatePaymentProofBytes,
  type PaymentProofMimeType,
} from "./file-validation";
import { paymentReviewSchema, proofUploadSchema } from "./schemas";

type PaymentError = { message: string } | null;

type PaymentClient = {
  rpc(
    name: string,
    args: Record<string, unknown>,
  ): Promise<{ data: unknown; error: PaymentError }>;
  storage: {
    from(bucket: string): {
      upload(
        path: string,
        file: File,
        options: {
          cacheControl: string;
          contentType: string;
          upsert: boolean;
        },
      ): Promise<{ data: unknown; error: PaymentError }>;
      remove(paths: string[]): Promise<{ data: unknown; error: PaymentError }>;
      createSignedUrl(
        path: string,
        expiresIn: number,
      ): Promise<{
        data: { signedUrl: string } | null;
        error: PaymentError;
      }>;
    };
  };
};

export type PaymentActionState = {
  status: "idle" | "error" | "success";
  message: string | null;
  fieldErrors: Record<string, string[]>;
};

export const INITIAL_PAYMENT_ACTION_STATE: PaymentActionState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};

function zodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flattened = z.flattenError(error).fieldErrors;
  return Object.fromEntries(
    Object.entries(flattened).filter(
      (entry): entry is [string, string[]] => entry[1] !== undefined,
    ),
  );
}

function failure(
  message: string,
  fieldErrors: Record<string, string[]> = {},
): PaymentActionState {
  return { status: "error", message, fieldErrors };
}

type PreparedProof = {
  proof_id: string;
  object_path: string;
};

type ProofSummary = {
  proof_id: string;
  mime_type: PaymentProofMimeType;
};

function proofExtension(mimeType: PaymentProofMimeType): string {
  if (mimeType === "image/png") {
    return "png";
  }
  if (mimeType === "image/webp") {
    return "webp";
  }
  return "jpg";
}

export async function handleProofUpload(
  client: PaymentClient,
  formData: FormData,
): Promise<PaymentActionState> {
  const parsed = proofUploadSchema.safeParse({
    orderId: formData.get("orderId"),
  });

  if (!parsed.success) {
    return failure(
      "Periksa kembali data bukti pembayaran.",
      zodFieldErrors(parsed.error),
    );
  }

  const fileValue = formData.get("proof");
  if (!(fileValue instanceof File)) {
    return failure("Pilih file bukti pembayaran.", {
      proof: ["Pilih file bukti pembayaran."],
    });
  }

  const fileError = await validatePaymentProofBytes(fileValue);
  if (fileError) {
    return failure(fileError, { proof: [fileError] });
  }

  const prepared = await client.rpc("prepare_payment_proof", {
    p_mime_type: fileValue.type,
    p_order_id: parsed.data.orderId,
    p_size_bytes: fileValue.size,
  });
  const preparedProof = (prepared.data as PreparedProof[] | null)?.[0];

  if (prepared.error || !preparedProof) {
    return failure(
      "Bukti belum dapat disiapkan. Pastikan nominal akhir tersedia dan status pembayaran memungkinkan.",
    );
  }

  const bucket = client.storage.from("payment-proofs");
  const uploaded = await bucket.upload(preparedProof.object_path, fileValue, {
    cacheControl: "0",
    contentType: fileValue.type,
    upsert: false,
  });

  if (uploaded.error) {
    await client.rpc("discard_payment_proof", {
      p_proof_id: preparedProof.proof_id,
    });
    return failure("Upload bukti gagal. Silakan coba lagi.");
  }

  const finalized = await client.rpc("finalize_payment_proof", {
    p_proof_id: preparedProof.proof_id,
  });

  if (finalized.error) {
    await bucket.remove([preparedProof.object_path]);
    await client.rpc("discard_payment_proof", {
      p_proof_id: preparedProof.proof_id,
    });
    return failure("Bukti belum dapat disimpan. Silakan coba lagi.");
  }

  return {
    status: "success",
    message: "Bukti pembayaran dikirim dan menunggu tinjauan pembeli.",
    fieldErrors: {},
  };
}

export async function handlePaymentReview(
  client: PaymentClient,
  formData: FormData,
): Promise<PaymentActionState> {
  const parsed = paymentReviewSchema.safeParse({
    orderId: formData.get("orderId"),
    decision: formData.get("decision"),
    rejectionReason: formData.get("rejectionReason"),
  });

  if (!parsed.success) {
    return failure(
      "Periksa kembali keputusan pembayaran.",
      zodFieldErrors(parsed.error),
    );
  }

  const { error } = await client.rpc("review_payment_proof", {
    p_decision: parsed.data.decision,
    p_order_id: parsed.data.orderId,
    p_rejection_reason: parsed.data.rejectionReason,
  });

  if (error) {
    return failure(
      "Pembayaran belum dapat ditinjau. Muat ulang dan periksa status terbaru.",
    );
  }

  return {
    status: "success",
    message:
      parsed.data.decision === "CONFIRM"
        ? "Pembayaran dikonfirmasi."
        : "Bukti ditolak dan dapat diganti oleh pemesan.",
    fieldErrors: {},
  };
}

export type PaymentProofUrlResult =
  | { ok: true; url: string }
  | { ok: false; message: string };

export async function handlePaymentProofUrl(
  client: PaymentClient,
  orderId: string,
): Promise<PaymentProofUrlResult> {
  const parsed = proofUploadSchema.safeParse({ orderId });
  if (!parsed.success) {
    return { ok: false, message: "Pesanan tidak valid." };
  }

  const summary = await client.rpc("get_payment_proof_summary", {
    p_order_id: parsed.data.orderId,
  });
  const proof = (summary.data as ProofSummary[] | null)?.[0];

  if (summary.error || !proof) {
    return { ok: false, message: "Bukti pembayaran tidak tersedia." };
  }

  const objectPath = `${parsed.data.orderId}/${proof.proof_id}.${proofExtension(
    proof.mime_type,
  )}`;
  const signed = await client.storage
    .from("payment-proofs")
    .createSignedUrl(objectPath, 60);

  if (signed.error || !signed.data?.signedUrl) {
    return {
      ok: false,
      message: "Bukti belum dapat dibuka. Silakan coba lagi.",
    };
  }

  return { ok: true, url: signed.data.signedUrl };
}
