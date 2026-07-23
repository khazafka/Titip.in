import { describe, expect, it, vi } from "vitest";

import {
  createSessionWithClient,
  transitionSessionWithClient,
  type WorkflowRpcClient,
} from "./action-handlers";

function validFormData() {
  const data = new FormData();
  data.set("destination", " Kantin Selatan ");
  data.set("description", " Makan siang ");
  data.set(
    "orderDeadline",
    new Date(Date.now() + 3_600_000).toISOString(),
  );
  data.set("estimatedDepartureAt", "");
  data.set("paymentSource", "override");
  data.set("paymentAccountId", "");
  data.set("paymentProvider", " BCA ");
  data.set("paymentAccountNumber", " 1234567890 ");
  data.set("paymentAccountHolder", " Buyer Test ");
  return data;
}

function client(
  response: { data: unknown; error: { message?: string } | null } = {
    data: "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70",
    error: null,
  },
): WorkflowRpcClient {
  return {
    rpc: vi.fn().mockResolvedValue(response),
  };
}

describe("createSessionWithClient", () => {
  it("validates and calls the identity-safe session RPC", async () => {
    const rpcClient = client();

    const result = await createSessionWithClient(
      rpcClient,
      "authenticated-user",
      validFormData(),
    );

    expect(rpcClient.rpc).toHaveBeenCalledWith("create_titip_session", {
      p_destination: "Kantin Selatan",
      p_description: "Makan siang",
      p_order_deadline: expect.any(String),
      p_estimated_departure_at: null,
      p_payment_account_id: null,
      p_payment_provider: "BCA",
      p_payment_account_number: "1234567890",
      p_payment_account_holder: "Buyer Test",
    });
    expect(result.state.status).toBe("success");
    expect(result.sessionId).toBe(
      "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70",
    );
  });

  it("does not call Supabase for missing auth or invalid input", async () => {
    const rpcClient = client();

    const missingAuth = await createSessionWithClient(
      rpcClient,
      null,
      validFormData(),
    );
    const invalid = validFormData();
    invalid.set("destination", "");
    const invalidInput = await createSessionWithClient(
      rpcClient,
      "authenticated-user",
      invalid,
    );

    expect(rpcClient.rpc).not.toHaveBeenCalled();
    expect(missingAuth.state.message).toMatch(/masuk kembali/i);
    expect(invalidInput.state.fieldErrors.destination).toBeDefined();
  });

  it("maps database deadline failures without exposing raw detail", async () => {
    const rpcClient = client({
      data: null,
      error: { message: "DEADLINE_MUST_BE_FUTURE raw sql detail" },
    });

    const result = await createSessionWithClient(
      rpcClient,
      "authenticated-user",
      validFormData(),
    );

    expect(result.state.message).toBe(
      "Batas pesanan harus berada di masa mendatang.",
    );
    expect(result.state.message).not.toContain("raw sql");
  });
});

describe("transitionSessionWithClient", () => {
  it("calls only the constrained lifecycle RPC", async () => {
    const rpcClient = client({ data: null, error: null });
    const data = new FormData();
    data.set("sessionId", "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70");
    data.set("targetStatus", "SHOPPING");

    const result = await transitionSessionWithClient(
      rpcClient,
      "authenticated-user",
      data,
    );

    expect(rpcClient.rpc).toHaveBeenCalledWith(
      "transition_titip_session",
      {
        p_session_id: "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70",
        p_target_status: "SHOPPING",
      },
    );
    expect(result.state.status).toBe("success");
  });
});
