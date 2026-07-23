import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { parseServerEnvironment } from "./server";

describe("parseServerEnvironment", () => {
  it("allows the service-role key to remain unconfigured", () => {
    expect(
      parseServerEnvironment({ SUPABASE_SERVICE_ROLE_KEY: "" }),
    ).toEqual({
      SUPABASE_SERVICE_ROLE_KEY: undefined,
    });
  });

  it("keeps a configured service-role key server-side", () => {
    expect(
      parseServerEnvironment({
        SUPABASE_SERVICE_ROLE_KEY: "server-secret-value",
      }).SUPABASE_SERVICE_ROLE_KEY,
    ).toBe("server-secret-value");
  });
});
