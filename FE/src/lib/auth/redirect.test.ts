import { describe, expect, it } from "vitest";

import { getSafeRedirectPath } from "./redirect";

describe("getSafeRedirectPath", () => {
  it("keeps an internal application path", () => {
    expect(getSafeRedirectPath("/dashboard?welcome=1")).toBe(
      "/dashboard?welcome=1",
    );
  });

  it.each(["https://evil.example", "//evil.example", "dashboard", null])(
    "falls back for an unsafe destination: %s",
    (destination) => {
      expect(getSafeRedirectPath(destination)).toBe("/dashboard");
    },
  );
});
