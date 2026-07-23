import { describe, expect, it } from "vitest";

import {
  MAX_PAYMENT_PROOF_BYTES,
  validatePaymentProofBytes,
  validatePaymentProofFile,
} from "./file-validation";

function imageFile(
  bytes: number[],
  type: "image/jpeg" | "image/png" | "image/webp",
) {
  return new File([new Uint8Array(bytes)], "untrusted-name.bin", { type });
}

describe("payment proof file validation", () => {
  it("accepts JPEG, PNG, and WebP signatures", async () => {
    const files = [
      imageFile([0xff, 0xd8, 0xff, 0x00], "image/jpeg"),
      imageFile(
        [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
        "image/png",
      ),
      imageFile(
        [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50],
        "image/webp",
      ),
    ];

    for (const file of files) {
      expect(validatePaymentProofFile(file)).toBeNull();
      await expect(validatePaymentProofBytes(file)).resolves.toBeNull();
    }
  });

  it("rejects empty, unsupported, and oversized files", () => {
    expect(
      validatePaymentProofFile(
        new File([], "empty.jpg", { type: "image/jpeg" }),
      ),
    ).toMatch(/kosong/i);
    expect(
      validatePaymentProofFile(
        new File(["pdf"], "proof.pdf", { type: "application/pdf" }),
      ),
    ).toMatch(/JPG/i);
    expect(
      validatePaymentProofFile({
        size: MAX_PAYMENT_PROOF_BYTES + 1,
        type: "image/png",
      }),
    ).toMatch(/5 MB/i);
  });

  it("rejects a spoofed declared image MIME type", async () => {
    const file = imageFile([0x25, 0x50, 0x44, 0x46], "image/jpeg");

    await expect(validatePaymentProofBytes(file)).resolves.toMatch(
      /isi file/i,
    );
  });
});
