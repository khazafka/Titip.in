import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WorkflowActionState } from "@/features/sessions/action-handlers";

import { OrderForm } from "./order-form";

async function action(): Promise<WorkflowActionState> {
  return { status: "idle", message: null, fieldErrors: {} };
}

describe("OrderForm", () => {
  it("supports repeatable manual items and serializes normalized form state", () => {
    const { container } = render(
      <OrderForm action={action} sessionId="session-1" />,
    );

    expect(screen.getAllByLabelText("Nama item")).toHaveLength(1);
    fireEvent.click(
      screen.getByRole("button", { name: "Tambah item" }),
    );
    expect(screen.getAllByLabelText("Nama item")).toHaveLength(2);

    fireEvent.change(screen.getAllByLabelText("Nama item")[0], {
      target: { value: "Nasi ayam" },
    });
    fireEvent.change(screen.getAllByLabelText("Jumlah")[0], {
      target: { value: "2" },
    });

    const serialized = container.querySelector<HTMLInputElement>(
      'input[name="items"]',
    );
    expect(serialized?.value).toContain('"name":"Nasi ayam"');
    expect(serialized?.value).toContain('"quantity":"2"');
  });

  it("prefills an editable existing order and exposes cancellation", () => {
    render(
      <OrderForm
        action={action}
        cancelAction={action}
        existingOrder={{
          id: "order-1",
          items: [
            {
              id: "item-1",
              name: "Es teh",
              quantity: 1,
              notes: null,
              estimatedUnitPrice: 5000,
              finalUnitPrice: null,
              status: "REQUESTED",
              lineTotal: 0,
            },
          ],
        }}
        sessionId="session-1"
      />,
    );

    expect(screen.getByDisplayValue("Es teh")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Perbarui pesanan" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Batalkan pesanan" }),
    ).toBeInTheDocument();
  });
});
