import { z } from "zod";

const nullableText = (maximum: number, message: string) =>
  z.preprocess(
    (value) =>
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "")
        ? null
        : value,
    z.string().trim().max(maximum, message).nullable(),
  );

const nullablePrice = z.preprocess(
  (value) =>
    value === "" || value === null || value === undefined
      ? null
      : Number(value),
  z
    .number("Harga harus berupa angka.")
    .int("Harga harus berupa bilangan bulat.")
    .min(0, "Harga tidak boleh negatif.")
    .nullable(),
);

export const orderItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama item wajib diisi.")
    .max(100, "Nama item maksimal 100 karakter."),
  quantity: z.coerce
    .number("Jumlah harus berupa angka.")
    .int("Jumlah harus berupa bilangan bulat.")
    .min(1, "Jumlah minimal 1.")
    .max(20, "Jumlah maksimal 20."),
  notes: nullableText(300, "Catatan maksimal 300 karakter."),
  estimatedUnitPrice: nullablePrice,
});

const itemArraySchema = z
  .array(orderItemSchema)
  .min(1, "Tambahkan minimal satu item.");

export const orderSubmissionSchema = z.object({
  sessionId: z.uuid("Sesi tidak valid."),
  items: z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }, itemArraySchema),
});

export const cancelOrderSchema = z.object({
  orderId: z.uuid("Pesanan tidak valid."),
  sessionId: z.uuid("Sesi tidak valid."),
});

export const itemManagementSchema = z
  .object({
    itemId: z.uuid("Item tidak valid."),
    sessionId: z.uuid("Sesi tidak valid."),
    targetStatus: z.enum(["PURCHASED", "UNAVAILABLE", "DELIVERED"]),
    finalUnitPrice: nullablePrice,
  })
  .superRefine((value, context) => {
    if (
      value.targetStatus === "UNAVAILABLE" &&
      value.finalUnitPrice !== null
    ) {
      context.addIssue({
        code: "custom",
        path: ["finalUnitPrice"],
        message: "Item yang tidak tersedia tidak memiliki harga akhir.",
      });
    }

    if (
      value.targetStatus === "DELIVERED" &&
      value.finalUnitPrice === null
    ) {
      context.addIssue({
        code: "custom",
        path: ["finalUnitPrice"],
        message: "Harga akhir wajib diisi sebelum item diserahkan.",
      });
    }
  });

export type OrderItemInput = z.infer<typeof orderItemSchema>;
export type OrderSubmissionInput = z.infer<typeof orderSubmissionSchema>;
export type ItemManagementInput = z.infer<typeof itemManagementSchema>;
