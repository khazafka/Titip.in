import { describe, expect, it } from "vitest";

import { paymentReviewSchema, proofUploadSchema } from "./schemas";

describe("payment schemas", () => {
  it("accepts a valid proof upload order id", () => {
    expect(
      proofUploadSchema.parse({
        orderId: "64821752-8cd8-4b8e-9a6e-066e805ba246",
      }),
    ).toEqual({
      orderId: "64821752-8cd8-4b8e-9a6e-066e805ba246",
    });
  });

  it("normalizes confirmation and rejection decisions", () => {
    expect(
      paymentReviewSchema.parse({
        orderId: "64821752-8cd8-4b8e-9a6e-066e805ba246",
        decision: "CONFIRM",
        rejectionReason: "",
      }),
    ).toMatchObject({ decision: "CONFIRM", rejectionReason: null });

    expect(
      paymentReviewSchema.parse({
        orderId: "64821752-8cd8-4b8e-9a6e-066e805ba246",
        decision: "REJECT",
        rejectionReason: "  Nominal belum sesuai. ",
      }),
    ).toMatchObject({
      decision: "REJECT",
      rejectionReason: "Nominal belum sesuai.",
    });
  });

  it("rejects an overlong rejection reason", () => {
    expect(
      paymentReviewSchema.safeParse({
        orderId: "64821752-8cd8-4b8e-9a6e-066e805ba246",
        decision: "REJECT",
        rejectionReason: "x".repeat(501),
      }).success,
    ).toBe(false);
  });
});
