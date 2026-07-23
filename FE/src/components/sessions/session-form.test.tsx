import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WorkflowActionState } from "@/features/sessions/action-handlers";

import { SessionForm } from "./session-form";

async function action(): Promise<WorkflowActionState> {
  return { status: "idle", message: null, fieldErrors: {} };
}

describe("SessionForm", () => {
  it("renders required session fields and supports saved or override payment details", () => {
    render(
      <SessionForm
        accounts={[
          {
            id: "account-1",
            provider: "BCA",
            accountNumber: "1234567890",
            accountHolder: "Nadia",
            isDefault: true,
          },
        ]}
        action={action}
      />,
    );

    expect(screen.getByLabelText("Tujuan pembelian")).toBeRequired();
    expect(screen.getByLabelText("Batas pesanan")).toBeRequired();
    expect(
      screen.getByRole("radio", { name: /rekening tersimpan/i }),
    ).toBeChecked();
    expect(screen.getByText(/•••• 7890/)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("radio", { name: /detail khusus sesi/i }),
    );
    expect(screen.getByLabelText("Penyedia pembayaran")).toBeRequired();
    expect(screen.getByLabelText("Nomor rekening")).toBeRequired();
    expect(screen.getByLabelText("Nama pemilik rekening")).toBeRequired();
  });

  it("falls back to session-specific details when no saved account exists", () => {
    render(<SessionForm accounts={[]} action={action} />);

    expect(
      screen.getByRole("radio", { name: /detail khusus sesi/i }),
    ).toBeChecked();
    expect(
      screen.queryByRole("radio", { name: /rekening tersimpan/i }),
    ).not.toBeInTheDocument();
  });
});
