import { describe, expect, it, vi } from "vitest";

import {
  calculatePaymentReconciliation,
  getPaymentProofSummary,
} from "./queries";

describe("payment projections", () => {
  it("calculates paid, outstanding, and every requester payment count", () => {
    expect(
      calculatePaymentReconciliation([
        { paymentStatus: "UNPAID", total: 10_000 },
        { paymentStatus: "PROOF_SUBMITTED", total: 20_000 },
        { paymentStatus: "PROOF_REJECTED", total: 30_000 },
        { paymentStatus: "PAID", total: 40_000 },
      ]),
    ).toEqual({
      purchasedTotal: 100_000,
      paidTotal: 40_000,
      outstandingBalance: 60_000,
      requesterCount: 4,
      counts: {
        UNPAID: 1,
        PROOF_SUBMITTED: 1,
        PROOF_REJECTED: 1,
        PAID: 1,
      },
    });
  });

  it("returns an authorized proof summary without a storage path", async () => {
    const rpc = vi.fn(async () => ({
      data: [
        {
          proof_id: "0b55fe48-b2bf-418b-aa22-222682a0473d",
          mime_type: "image/jpeg",
          size_bytes: 1024,
          submitted_at: "2026-07-23T00:00:00.000Z",
          rejected_at: null,
          verified_at: null,
        },
      ],
      error: null,
    }));

    const result = await getPaymentProofSummary(
      { rpc },
      "64821752-8cd8-4b8e-9a6e-066e805ba246",
    );

    expect(result).toEqual({
      ok: true,
      proof: {
        id: "0b55fe48-b2bf-418b-aa22-222682a0473d",
        mimeType: "image/jpeg",
        sizeBytes: 1024,
        submittedAt: "2026-07-23T00:00:00.000Z",
        rejectedAt: null,
        verifiedAt: null,
      },
    });
    expect(JSON.stringify(result)).not.toContain("storage_path");
  });
});
