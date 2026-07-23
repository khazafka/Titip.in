import { z } from "zod";

const nullableTrimmedReason = z.preprocess(
  (value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  },
  z
    .string()
    .max(500, "Alasan penolakan maksimal 500 karakter.")
    .nullable(),
);

export const proofUploadSchema = z.object({
  orderId: z.uuid("Pesanan tidak valid."),
});

export const paymentReviewSchema = z.object({
  orderId: z.uuid("Pesanan tidak valid."),
  decision: z.enum(["CONFIRM", "REJECT"], {
    message: "Keputusan pembayaran tidak valid.",
  }),
  rejectionReason: nullableTrimmedReason,
});
