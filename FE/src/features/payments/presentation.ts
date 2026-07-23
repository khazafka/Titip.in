import type { PaymentStatus } from "./types";

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  UNPAID: "Belum dibayar",
  PROOF_SUBMITTED: "Menunggu tinjauan",
  PROOF_REJECTED: "Bukti ditolak",
  PAID: "Lunas",
};
