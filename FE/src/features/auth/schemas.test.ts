import { describe, expect, it } from "vitest";

import { loginSchema, registrationSchema } from "./schemas";

describe("loginSchema", () => {
  it("normalizes a valid email and preserves the password", () => {
    expect(
      loginSchema.parse({
        email: "  EMPLOYEE@EXAMPLE.COM ",
        password: "secret-password",
        next: "/dashboard",
      }),
    ).toEqual({
      email: "employee@example.com",
      password: "secret-password",
      next: "/dashboard",
    });
  });

  it("rejects an invalid email and empty password", () => {
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "" }).success,
    ).toBe(false);
  });
});

describe("registrationSchema", () => {
  it("accepts and normalizes valid registration data", () => {
    expect(
      registrationSchema.parse({
        displayName: "  Nadia Putri ",
        email: " NADIA@EXAMPLE.COM ",
        password: "correct-horse",
        confirmPassword: "correct-horse",
      }),
    ).toEqual({
      displayName: "Nadia Putri",
      email: "nadia@example.com",
      password: "correct-horse",
      confirmPassword: "correct-horse",
    });
  });

  it.each([
    {
      displayName: "",
      email: "user@example.com",
      password: "correct-horse",
      confirmPassword: "correct-horse",
    },
    {
      displayName: "A".repeat(101),
      email: "user@example.com",
      password: "correct-horse",
      confirmPassword: "correct-horse",
    },
    {
      displayName: "User",
      email: "invalid",
      password: "correct-horse",
      confirmPassword: "correct-horse",
    },
    {
      displayName: "User",
      email: "user@example.com",
      password: "short",
      confirmPassword: "short",
    },
    {
      displayName: "User",
      email: "user@example.com",
      password: "correct-horse",
      confirmPassword: "different-password",
    },
    {
      displayName: "User\u0000Name",
      email: "user@example.com",
      password: "correct-horse",
      confirmPassword: "correct-horse",
    },
  ])("rejects invalid registration data: %#", (input) => {
    expect(registrationSchema.safeParse(input).success).toBe(false);
  });
});
