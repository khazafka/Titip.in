import { z } from "zod";

function optionalText(maximum: number, message: string) {
  return z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().max(maximum, message).nullable(),
  );
}

function optionalDateTime() {
  return z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z
      .string()
      .refine(
        (value) => !Number.isNaN(new Date(value).getTime()),
        "Waktu keberangkatan tidak valid.",
      )
      .transform((value) => new Date(value).toISOString())
      .nullable(),
  );
}

const optionalPaymentText = (maximum: number, message: string) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().max(maximum, message).nullable(),
  );

export const sessionSchema = z
  .object({
    destination: z
      .string()
      .trim()
      .min(1, "Tujuan wajib diisi.")
      .max(150, "Tujuan maksimal 150 karakter."),
    description: optionalText(500, "Deskripsi maksimal 500 karakter."),
    orderDeadline: z
      .string()
      .refine(
        (value) => !Number.isNaN(new Date(value).getTime()),
        "Batas pesanan tidak valid.",
      )
      .transform((value) => new Date(value).toISOString())
      .refine(
        (value) => new Date(value).getTime() > Date.now(),
        "Batas pesanan harus berada di masa mendatang.",
      ),
    estimatedDepartureAt: optionalDateTime(),
    paymentSource: z.enum(["saved", "override"]),
    paymentAccountId: z.preprocess(
      (value) =>
        typeof value === "string" && value.trim() === "" ? null : value,
      z.uuid("Pilih rekening tersimpan yang valid.").nullable(),
    ),
    paymentProvider: optionalPaymentText(
      50,
      "Nama penyedia pembayaran maksimal 50 karakter.",
    ),
    paymentAccountNumber: optionalPaymentText(
      50,
      "Nomor rekening maksimal 50 karakter.",
    ),
    paymentAccountHolder: optionalPaymentText(
      100,
      "Nama pemilik rekening maksimal 100 karakter.",
    ),
  })
  .superRefine((value, context) => {
    if (value.paymentSource === "saved") {
      if (!value.paymentAccountId) {
        context.addIssue({
          code: "custom",
          path: ["paymentAccountId"],
          message: "Pilih rekening tersimpan.",
        });
      }

      return;
    }

    if (!value.paymentProvider) {
      context.addIssue({
        code: "custom",
        path: ["paymentProvider"],
        message: "Penyedia pembayaran wajib diisi.",
      });
    }
    if (!value.paymentAccountNumber) {
      context.addIssue({
        code: "custom",
        path: ["paymentAccountNumber"],
        message: "Nomor rekening wajib diisi.",
      });
    }
    if (!value.paymentAccountHolder) {
      context.addIssue({
        code: "custom",
        path: ["paymentAccountHolder"],
        message: "Nama pemilik rekening wajib diisi.",
      });
    }
  })
  .transform((value) =>
    value.paymentSource === "saved"
      ? {
          ...value,
          paymentProvider: null,
          paymentAccountNumber: null,
          paymentAccountHolder: null,
        }
      : {
          ...value,
          paymentAccountId: null,
        },
  );

export const transitionSessionSchema = z.object({
  sessionId: z.uuid("Sesi tidak valid."),
  targetStatus: z.enum(["CLOSED", "SHOPPING", "COMPLETED", "CANCELLED"]),
});

export type SessionInput = z.infer<typeof sessionSchema>;
export type TransitionSessionInput = z.infer<
  typeof transitionSessionSchema
>;
