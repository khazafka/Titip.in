import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WorkflowActionState } from "@/features/sessions/action-handlers";

import {
  ItemManagementForm,
  SessionTransitionControls,
} from "./item-management-form";

async function action(): Promise<WorkflowActionState> {
  return { status: "idle", message: null, fieldErrors: {} };
}

describe("ItemManagementForm", () => {
  it("offers purchase outcomes for requested items", () => {
    render(
      <ItemManagementForm
        action={action}
        item={{
          id: "item-1",
          name: "Nasi ayam",
          quantity: 2,
          notes: null,
          estimatedUnitPrice: 15000,
          finalUnitPrice: null,
          status: "REQUESTED",
          lineTotal: 0,
        }}
        sessionId="session-1"
      />,
    );

    expect(screen.getByLabelText("Hasil pembelian")).toHaveValue(
      "PURCHASED",
    );
    expect(screen.getByLabelText("Harga akhir per item")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Simpan hasil" }),
    ).toBeInTheDocument();
  });

  it("locks the reconciled amount while still allowing delivery", () => {
    render(
      <ItemManagementForm
        action={action}
        item={{
          id: "item-locked",
          name: "Nasi ayam",
          quantity: 1,
          notes: null,
          estimatedUnitPrice: 15000,
          finalUnitPrice: 18000,
          status: "PURCHASED",
          lineTotal: 18000,
        }}
        paymentLocked
        sessionId="session-1"
      />,
    );

    expect(screen.getByLabelText("Harga akhir per item")).toBeDisabled();
    expect(
      screen.queryByRole("option", { name: "Tidak tersedia" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Sudah diserahkan" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Nominal dikunci selama bukti ditinjau atau sudah lunas."),
    ).toBeInTheDocument();
  });
});

describe("SessionTransitionControls", () => {
  it("renders only valid lifecycle actions for each source state", () => {
    const { rerender } = render(
      <SessionTransitionControls
        action={action}
        sessionId="session-1"
        status="OPEN"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Tutup pesanan" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Batalkan sesi" }),
    ).toBeInTheDocument();

    rerender(
      <SessionTransitionControls
        action={action}
        sessionId="session-1"
        status="CLOSED"
      />,
    );
    expect(
      screen.getByRole("button", { name: "Mulai belanja" }),
    ).toBeInTheDocument();

    rerender(
      <SessionTransitionControls
        action={action}
        sessionId="session-1"
        status="SHOPPING"
      />,
    );
    expect(
      screen.getByRole("button", { name: "Selesaikan sesi" }),
    ).toBeInTheDocument();
  });
});
