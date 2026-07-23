import { describe, expect, it } from "vitest";

import {
  itemManagementSchema,
  orderSubmissionSchema,
} from "./schemas";

const sessionId = "3f9b1a8d-c31f-49fd-a5cf-74c9a7681f70";

describe("orderSubmissionSchema", () => {
  it("parses and normalizes one or more manual items", () => {
    const result = orderSubmissionSchema.safeParse({
      sessionId,
      items: JSON.stringify([
        {
          name: "  Nasi ayam ",
          quantity: "2",
          notes: "  Sambal terpisah ",
          estimatedUnitPrice: "15000",
        },
        {
          name: "Es teh",
          quantity: 1,
          notes: "",
          estimatedUnitPrice: "",
        },
      ]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items).toEqual([
        {
          name: "Nasi ayam",
          quantity: 2,
          notes: "Sambal terpisah",
          estimatedUnitPrice: 15000,
        },
        {
          name: "Es teh",
          quantity: 1,
          notes: null,
          estimatedUnitPrice: null,
        },
      ]);
    }
  });

  it("rejects malformed JSON and invalid item boundaries", () => {
    expect(
      orderSubmissionSchema.safeParse({ sessionId, items: "{" }).success,
    ).toBe(false);

    const invalid = orderSubmissionSchema.safeParse({
      sessionId,
      items: JSON.stringify([
        {
          name: "",
          quantity: 21,
          notes: "x".repeat(301),
          estimatedUnitPrice: -1,
        },
      ]),
    });
    expect(invalid.success).toBe(false);
  });
});

describe("itemManagementSchema", () => {
  it("accepts a purchased item with a non-negative integer final price", () => {
    expect(
      itemManagementSchema.safeParse({
        itemId: sessionId,
        sessionId,
        targetStatus: "PURCHASED",
        finalUnitPrice: "18000",
      }).success,
    ).toBe(true);
  });

  it("rejects unavailable items with prices and delivered items without prices", () => {
    expect(
      itemManagementSchema.safeParse({
        itemId: sessionId,
        sessionId,
        targetStatus: "UNAVAILABLE",
        finalUnitPrice: "1000",
      }).success,
    ).toBe(false);
    expect(
      itemManagementSchema.safeParse({
        itemId: sessionId,
        sessionId,
        targetStatus: "DELIVERED",
        finalUnitPrice: "",
      }).success,
    ).toBe(false);
  });
});
