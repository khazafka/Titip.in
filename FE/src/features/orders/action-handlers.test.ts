import { describe, expect, it, vi } from "vitest";

import type { WorkflowRpcClient } from "@/features/sessions/action-handlers";

import {
  cancelOrderWithClient,
  saveOrderWithClient,
  updateItemWithClient,
} from "./action-handlers";

const id = "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70";

function client(
  response: { data: unknown; error: { message?: string } | null } = {
    data: id,
    error: null,
  },
): WorkflowRpcClient {
  return { rpc: vi.fn().mockResolvedValue(response) };
}

describe("requester order handlers", () => {
  it("submits only normalized items through the atomic RPC", async () => {
    const rpcClient = client();
    const data = new FormData();
    data.set("sessionId", id);
    data.set(
      "items",
      JSON.stringify([
        {
          name: " Nasi ayam ",
          quantity: "2",
          notes: "",
          estimatedUnitPrice: "15000",
        },
      ]),
    );

    const result = await saveOrderWithClient(
      rpcClient,
      "authenticated-user",
      data,
    );

    expect(rpcClient.rpc).toHaveBeenCalledWith("upsert_titip_order", {
      p_session_id: id,
      p_items: [
        {
          name: "Nasi ayam",
          quantity: 2,
          notes: null,
          estimatedUnitPrice: 15000,
        },
      ],
    });
    expect(result.state.status).toBe("success");
  });

  it("maps a deadline failure to a stable requester message", async () => {
    const rpcClient = client({
      data: null,
      error: { message: "DEADLINE_PASSED internal detail" },
    });
    const data = new FormData();
    data.set("sessionId", id);
    data.set(
      "items",
      JSON.stringify([{ name: "Es teh", quantity: 1 }]),
    );

    const result = await saveOrderWithClient(
      rpcClient,
      "authenticated-user",
      data,
    );

    expect(result.state.message).toBe(
      "Batas pesanan telah lewat. Pesanan tidak dapat diubah.",
    );
  });

  it("cancels only through the owner-checked RPC", async () => {
    const rpcClient = client({ data: null, error: null });
    const data = new FormData();
    data.set("orderId", id);
    data.set("sessionId", id);

    const result = await cancelOrderWithClient(
      rpcClient,
      "authenticated-user",
      data,
    );

    expect(rpcClient.rpc).toHaveBeenCalledWith("cancel_titip_order", {
      p_order_id: id,
    });
    expect(result.state.status).toBe("success");
  });
});

describe("buyer item handler", () => {
  it("sends status and integer final price to the buyer-only RPC", async () => {
    const rpcClient = client({ data: null, error: null });
    const data = new FormData();
    data.set("itemId", id);
    data.set("sessionId", id);
    data.set("targetStatus", "DELIVERED");
    data.set("finalUnitPrice", "18000");

    const result = await updateItemWithClient(
      rpcClient,
      "authenticated-user",
      data,
    );

    expect(rpcClient.rpc).toHaveBeenCalledWith("update_titip_item", {
      p_item_id: id,
      p_target_status: "DELIVERED",
      p_final_unit_price: 18000,
    });
    expect(result.state.status).toBe("success");
  });
});
