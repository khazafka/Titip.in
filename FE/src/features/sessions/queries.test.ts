import { describe, expect, it } from "vitest";

import {
  calculateOrderTotal,
  isActiveSession,
  mapSessionSummary,
  maskAccountNumber,
} from "./queries";

describe("session query mapping", () => {
  it("maps ownership and masks the account number", () => {
    expect(
      mapSessionSummary(
        {
          id: "session-1",
          buyer_id: "buyer-1",
          destination: "Kantin Selatan",
          description: null,
          order_deadline: "2026-07-23T10:00:00.000Z",
          estimated_departure_at: null,
          status: "OPEN",
          payment_provider_snapshot: "BCA",
          payment_account_number_snapshot: "1234567890",
          profiles: { display_name: "Nadia" },
        },
        "buyer-1",
      ),
    ).toMatchObject({
      buyerName: "Nadia",
      isOwned: true,
      maskedAccount: "BCA •••• 7890",
    });
  });

  it("identifies only unexpired OPEN sessions as active", () => {
    expect(
      isActiveSession(
        { status: "OPEN", orderDeadline: "2026-07-23T10:00:00.000Z" },
        new Date("2026-07-23T09:00:00.000Z"),
      ),
    ).toBe(true);
    expect(
      isActiveSession(
        { status: "OPEN", orderDeadline: "2026-07-23T08:00:00.000Z" },
        new Date("2026-07-23T09:00:00.000Z"),
      ),
    ).toBe(false);
  });

  it("totals only purchased or delivered items with final prices", () => {
    expect(
      calculateOrderTotal([
        { status: "PURCHASED", quantity: 2, finalUnitPrice: 12000 },
        { status: "DELIVERED", quantity: 1, finalUnitPrice: 8000 },
        { status: "UNAVAILABLE", quantity: 4, finalUnitPrice: null },
        { status: "CANCELLED", quantity: 1, finalUnitPrice: 99999 },
      ]),
    ).toBe(32000);
  });

  it("never reveals a complete short or long account number", () => {
    expect(maskAccountNumber("1234567890")).toBe("•••• 7890");
    expect(maskAccountNumber("123")).toBe("•••• 123");
  });

  it("keeps the full snapshot out of general session summary mapping", () => {
    const summary = mapSessionSummary(
      {
        id: "session-1",
        buyer_id: "buyer-1",
        destination: "Kantin Selatan",
        description: null,
        order_deadline: "2026-07-23T10:00:00.000Z",
        estimated_departure_at: null,
        status: "OPEN",
        payment_provider_snapshot: "BCA",
        payment_account_number_snapshot: "1234567890",
        profiles: { display_name: "Nadia" },
      },
      "requester-1",
    );

    expect(JSON.stringify(summary)).not.toContain("1234567890");
    expect(summary.maskedAccount).toContain("7890");
  });
});
