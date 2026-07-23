import { describe, expect, it, vi } from "vitest";

import {
  handlePaymentReview,
  handlePaymentProofUrl,
  handleProofUpload,
} from "./action-handlers";

const orderId = "64821752-8cd8-4b8e-9a6e-066e805ba246";
const proofId = "0b55fe48-b2bf-418b-aa22-222682a0473d";
const objectPath = `${orderId}/${proofId}.jpg`;

function jpegFile() {
  return new File([new Uint8Array([0xff, 0xd8, 0xff, 0x00])], "receipt.jpg", {
    type: "image/jpeg",
  });
}

function uploadForm() {
  const form = new FormData();
  form.set("orderId", orderId);
  form.set("proof", jpegFile());
  return form;
}

function createClient(options?: {
  uploadError?: { message: string } | null;
  finalizeError?: { message: string } | null;
}) {
  const rpc = vi.fn(async (name: string) => {
    if (name === "prepare_payment_proof") {
      return {
        data: [{ proof_id: proofId, object_path: objectPath }],
        error: null,
      };
    }
    if (name === "finalize_payment_proof") {
      return { data: null, error: options?.finalizeError ?? null };
    }
    if (name === "get_payment_proof_summary") {
      return {
        data: [
          {
            proof_id: proofId,
            mime_type: "image/jpeg",
            size_bytes: 4,
            submitted_at: "2026-07-23T00:00:00.000Z",
            rejected_at: null,
            verified_at: null,
          },
        ],
        error: null,
      };
    }
    return { data: null, error: null };
  });
  const upload = vi.fn(async () => ({
    data: options?.uploadError ? null : { path: objectPath },
    error: options?.uploadError ?? null,
  }));
  const remove = vi.fn(async () => ({ data: null, error: null }));
  const createSignedUrl = vi.fn(async () => ({
    data: { signedUrl: "http://127.0.0.1:54321/storage/signed-proof" },
    error: null,
  }));
  const from = vi.fn(() => ({ upload, remove, createSignedUrl }));

  return {
    client: { rpc, storage: { from } },
    rpc,
    upload,
    remove,
    createSignedUrl,
  };
}

describe("payment action handlers", () => {
  it("prepares, uploads with a generated path, and finalizes proof", async () => {
    const { client, rpc, upload } = createClient();

    const result = await handleProofUpload(client, uploadForm());

    expect(result.status).toBe("success");
    expect(rpc).toHaveBeenNthCalledWith(1, "prepare_payment_proof", {
      p_mime_type: "image/jpeg",
      p_order_id: orderId,
      p_size_bytes: 4,
    });
    expect(upload).toHaveBeenCalledWith(
      objectPath,
      expect.any(File),
      expect.objectContaining({
        contentType: "image/jpeg",
        upsert: false,
      }),
    );
    expect(rpc).toHaveBeenCalledWith("finalize_payment_proof", {
      p_proof_id: proofId,
    });
    expect(objectPath).not.toContain("receipt.jpg");
  });

  it("cleans up the object and inactive metadata when finalization fails", async () => {
    const { client, rpc, remove } = createClient({
      finalizeError: { message: "finalize failed" },
    });

    const result = await handleProofUpload(client, uploadForm());

    expect(result.status).toBe("error");
    expect(remove).toHaveBeenCalledWith([objectPath]);
    expect(rpc).toHaveBeenCalledWith("discard_payment_proof", {
      p_proof_id: proofId,
    });
  });

  it("maps buyer review to the hardened review RPC", async () => {
    const { client, rpc } = createClient();
    const form = new FormData();
    form.set("orderId", orderId);
    form.set("decision", "REJECT");
    form.set("rejectionReason", "Nominal berbeda");

    const result = await handlePaymentReview(client, form);

    expect(result.status).toBe("success");
    expect(rpc).toHaveBeenCalledWith("review_payment_proof", {
      p_decision: "REJECT",
      p_order_id: orderId,
      p_rejection_reason: "Nominal berbeda",
    });
  });

  it("authorizes summary first and creates a 60-second signed URL", async () => {
    const { client, createSignedUrl } = createClient();

    const result = await handlePaymentProofUrl(client, orderId);

    expect(result).toEqual({
      ok: true,
      url: "http://127.0.0.1:54321/storage/signed-proof",
    });
    expect(createSignedUrl).toHaveBeenCalledWith(objectPath, 60);
  });
});
