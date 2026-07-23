import type {
  PaymentProofSummary,
  PaymentReconciliation,
  PaymentStatus,
} from "./types";

type ReconciliationOrder = {
  paymentStatus: PaymentStatus;
  total: number;
};

export function calculatePaymentReconciliation(
  orders: ReconciliationOrder[],
): PaymentReconciliation {
  const counts: Record<PaymentStatus, number> = {
    UNPAID: 0,
    PROOF_SUBMITTED: 0,
    PROOF_REJECTED: 0,
    PAID: 0,
  };

  let purchasedTotal = 0;
  let paidTotal = 0;

  for (const order of orders) {
    purchasedTotal += order.total;
    counts[order.paymentStatus] += 1;
    if (order.paymentStatus === "PAID") {
      paidTotal += order.total;
    }
  }

  return {
    purchasedTotal,
    paidTotal,
    outstandingBalance: purchasedTotal - paidTotal,
    requesterCount: orders.length,
    counts,
  };
}

type ProofSummaryRow = {
  proof_id: string;
  mime_type: string;
  size_bytes: number;
  submitted_at: string;
  rejected_at: string | null;
  verified_at: string | null;
};

export type PaymentQueryClient = {
  rpc(
    name: string,
    args: Record<string, unknown>,
  ): Promise<{ data: unknown; error: { message: string } | null }>;
};

export type PaymentProofSummaryResult =
  | { ok: true; proof: PaymentProofSummary | null }
  | { ok: false; reason: "query" };

export async function getPaymentProofSummary(
  client: PaymentQueryClient,
  orderId: string,
): Promise<PaymentProofSummaryResult> {
  const { data, error } = await client.rpc("get_payment_proof_summary", {
    p_order_id: orderId,
  });

  if (error) {
    return { ok: false, reason: "query" };
  }

  const row = (data as ProofSummaryRow[] | null)?.[0];
  if (!row) {
    return { ok: true, proof: null };
  }

  return {
    ok: true,
    proof: {
      id: row.proof_id,
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      submittedAt: row.submitted_at,
      rejectedAt: row.rejected_at,
      verifiedAt: row.verified_at,
    },
  };
}
