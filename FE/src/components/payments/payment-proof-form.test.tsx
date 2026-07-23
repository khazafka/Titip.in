import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PaymentProofForm } from "./payment-proof-form";

const action = vi.fn(async () => ({
  status: "success" as const,
  message: "ok",
  fieldErrors: {},
}));

describe("PaymentProofForm", () => {
  it("renders safe upload guidance and accepted image constraints", () => {
    render(
      <PaymentProofForm
        action={action}
        orderId="64821752-8cd8-4b8e-9a6e-066e805ba246"
        paymentStatus="UNPAID"
        rejectionReason={null}
      />,
    );

    const input = screen.getByLabelText("Bukti pembayaran");
    expect(input).toHaveAttribute(
      "accept",
      ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
    );
    expect(screen.getByText(/maksimal 5 MB/i)).toBeVisible();
    expect(screen.getByText(/potong informasi sensitif/i)).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Kirim bukti" }),
    ).toBeVisible();
  });

  it("presents rejected proof replacement and its reason", () => {
    render(
      <PaymentProofForm
        action={action}
        orderId="64821752-8cd8-4b8e-9a6e-066e805ba246"
        paymentStatus="PROOF_REJECTED"
        rejectionReason="Nominal belum sesuai"
      />,
    );

    expect(screen.getByText("Nominal belum sesuai")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Ganti bukti" }),
    ).toBeVisible();
  });
});
