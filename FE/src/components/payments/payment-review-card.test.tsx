import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PaymentReviewCard } from "./payment-review-card";

const action = vi.fn(async () => ({
  status: "success" as const,
  message: "ok",
  fieldErrors: {},
}));
const getUrl = vi.fn(async () => ({
  ok: true as const,
  url: "http://127.0.0.1/signed",
}));

describe("PaymentReviewCard", () => {
  it("shows amount, pending status, and buyer-only review controls", () => {
    render(
      <PaymentReviewCard
        action={action}
        amountOwed={42_000}
        getProofUrl={getUrl}
        orderId="64821752-8cd8-4b8e-9a6e-066e805ba246"
        paymentStatus="PROOF_SUBMITTED"
        requesterName="Dina"
      />,
    );

    expect(screen.getByText("Dina")).toBeVisible();
    expect(screen.getByText(/Rp\s*42\.000/)).toBeVisible();
    expect(screen.getByText("Menunggu tinjauan")).toBeVisible();
    expect(
      screen.getByRole("button", { name: /lihat bukti/i }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Konfirmasi pembayaran" }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Tolak bukti" }),
    ).toBeVisible();
    expect(screen.getByLabelText("Alasan penolakan")).toBeVisible();
  });

  it("does not expose review controls for a paid order", () => {
    render(
      <PaymentReviewCard
        action={action}
        amountOwed={42_000}
        getProofUrl={getUrl}
        orderId="64821752-8cd8-4b8e-9a6e-066e805ba246"
        paymentStatus="PAID"
        requesterName="Dina"
      />,
    );

    expect(screen.getByText("Lunas")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Konfirmasi pembayaran" }),
    ).not.toBeInTheDocument();
  });
});
