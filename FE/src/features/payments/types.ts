import type { Database } from "@/lib/supabase/database.types";

export type PaymentStatus = Database["public"]["Enums"]["payment_status"];

export type PaymentProofSummary = {
  id: string;
  mimeType: string;
  sizeBytes: number;
  submittedAt: string;
  rejectedAt: string | null;
  verifiedAt: string | null;
};

export type PaymentReconciliation = {
  purchasedTotal: number;
  paidTotal: number;
  outstandingBalance: number;
  requesterCount: number;
  counts: Record<PaymentStatus, number>;
};
