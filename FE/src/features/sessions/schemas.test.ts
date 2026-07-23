import { describe, expect, it } from "vitest";

import { sessionSchema, transitionSessionSchema } from "./schemas";

const future = new Date(Date.now() + 3_600_000).toISOString();

describe("sessionSchema", () => {
  it("normalizes a complete session-specific payment override", () => {
    const result = sessionSchema.safeParse({
      destination: "  Kantin Selatan  ",
      description: "  Makan siang tim  ",
      orderDeadline: future,
      estimatedDepartureAt: "",
      paymentSource: "override",
      paymentAccountId: "",
      paymentProvider: "  BCA ",
      paymentAccountNumber: " 1234567890 ",
      paymentAccountHolder: " Buyer Test ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        destination: "Kantin Selatan",
        description: "Makan siang tim",
        estimatedDepartureAt: null,
        paymentAccountId: null,
        paymentProvider: "BCA",
        paymentAccountNumber: "1234567890",
        paymentAccountHolder: "Buyer Test",
      });
    }
  });

  it("accepts one saved account without override details", () => {
    const result = sessionSchema.safeParse({
      destination: "Kedai Utara",
      description: "",
      orderDeadline: future,
      estimatedDepartureAt: "",
      paymentSource: "saved",
      paymentAccountId: "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70",
      paymentProvider: "",
      paymentAccountNumber: "",
      paymentAccountHolder: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBeNull();
      expect(result.data.paymentProvider).toBeNull();
    }
  });

  it("rejects blank destinations, past deadlines, and incomplete overrides", () => {
    const result = sessionSchema.safeParse({
      destination: " ",
      description: "",
      orderDeadline: new Date(Date.now() - 60_000).toISOString(),
      estimatedDepartureAt: "",
      paymentSource: "override",
      paymentAccountId: "",
      paymentProvider: "BCA",
      paymentAccountNumber: "",
      paymentAccountHolder: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(fields.destination).toBeDefined();
      expect(fields.orderDeadline).toBeDefined();
      expect(fields.paymentAccountNumber).toBeDefined();
      expect(fields.paymentAccountHolder).toBeDefined();
    }
  });
});

describe("transitionSessionSchema", () => {
  it("accepts only UUID session IDs and actionable target states", () => {
    expect(
      transitionSessionSchema.safeParse({
        sessionId: "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70",
        targetStatus: "SHOPPING",
      }).success,
    ).toBe(true);
    expect(
      transitionSessionSchema.safeParse({
        sessionId: "not-a-uuid",
        targetStatus: "OPEN",
      }).success,
    ).toBe(false);
  });
});
