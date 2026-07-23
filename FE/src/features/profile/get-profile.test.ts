import { describe, expect, it } from "vitest";

import {
  getProfileForUser,
  type ProfileQueryClient,
} from "./get-profile";

function clientFor(result: {
  data: {
    id: string;
    display_name: string;
    created_at: string;
    updated_at: string;
  } | null;
  error: { message: string } | null;
}): ProfileQueryClient {
  return {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => result,
        }),
      }),
    }),
  };
}

describe("getProfileForUser", () => {
  it("returns the authenticated user's real profile", async () => {
    const result = await getProfileForUser(
      clientFor({
        data: {
          id: "user-1",
          display_name: "Nadia",
          created_at: "2026-07-23T00:00:00Z",
          updated_at: "2026-07-23T00:00:00Z",
        },
        error: null,
      }),
      "user-1",
    );

    expect(result).toEqual({
      ok: true,
      profile: {
        id: "user-1",
        displayName: "Nadia",
        createdAt: "2026-07-23T00:00:00Z",
        updatedAt: "2026-07-23T00:00:00Z",
      },
    });
  });

  it("distinguishes a missing trigger-created profile", async () => {
    const result = await getProfileForUser(
      clientFor({ data: null, error: null }),
      "user-1",
    );

    expect(result).toEqual({ ok: false, reason: "missing" });
  });

  it("does not expose a database error message", async () => {
    const result = await getProfileForUser(
      clientFor({
        data: null,
        error: { message: "sensitive database detail" },
      }),
      "user-1",
    );

    expect(result).toEqual({ ok: false, reason: "query" });
  });
});
