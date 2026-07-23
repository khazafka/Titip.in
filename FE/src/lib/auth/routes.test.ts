import { describe, expect, it } from "vitest";

import { isAuthRoute, isProtectedRoute } from "./routes";

describe("route classification", () => {
  it.each(["/", "/login", "/register", "/auth/callback"])(
    "keeps %s public",
    (path) => {
      expect(isProtectedRoute(path)).toBe(false);
    },
  );

  it.each([
    "/dashboard",
    "/dashboard/activity",
    "/sessions",
    "/sessions/new",
    "/history",
    "/reminders",
    "/profile",
  ])("protects %s", (path) => {
    expect(isProtectedRoute(path)).toBe(true);
  });

  it.each(["/login", "/register"])("identifies %s as an auth form", (path) => {
    expect(isAuthRoute(path)).toBe(true);
  });

  it("does not treat the callback as an auth form redirect target", () => {
    expect(isAuthRoute("/auth/callback")).toBe(false);
  });
});
