import { describe, expect, it, vi } from "vitest";

import {
  handleLogin,
  handleRegistration,
  type AuthClient,
} from "./action-handlers";

function formData(values: Record<string, string>) {
  const data = new FormData();
  Object.entries(values).forEach(([key, value]) => data.set(key, value));
  return data;
}

function authClient(overrides?: Partial<AuthClient["auth"]>): AuthClient {
  return {
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({
        data: { session: { access_token: "token" } },
        error: null,
      }),
      signUp: vi.fn().mockResolvedValue({
        data: { session: { access_token: "token" } },
        error: null,
      }),
      ...overrides,
    },
  };
}

describe("handleLogin", () => {
  it("does not call Supabase when validation fails", async () => {
    const client = authClient();

    const result = await handleLogin(
      client,
      formData({ email: "invalid", password: "" }),
    );

    expect(client.auth.signInWithPassword).not.toHaveBeenCalled();
    expect(result.state.status).toBe("error");
    expect(result.state.fieldErrors.email).toBeDefined();
  });

  it("signs in and returns only a safe redirect", async () => {
    const client = authClient();

    const result = await handleLogin(
      client,
      formData({
        email: "user@example.com",
        password: "secret-password",
        next: "https://evil.example",
      }),
    );

    expect(client.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "user@example.com",
      password: "secret-password",
    });
    expect(result.redirectTo).toBe("/dashboard");
  });

  it("returns a stable error for invalid credentials", async () => {
    const client = authClient({
      signInWithPassword: vi.fn().mockResolvedValue({
        data: { session: null },
        error: { code: "invalid_credentials", message: "backend detail" },
      }),
    });

    const result = await handleLogin(
      client,
      formData({
        email: "user@example.com",
        password: "wrong-password",
      }),
    );

    expect(result.state.message).toBe(
      "Email atau kata sandi tidak sesuai.",
    );
  });
});

describe("handleRegistration", () => {
  it("sends only validated display-name metadata to Supabase Auth", async () => {
    const client = authClient();

    const result = await handleRegistration(
      client,
      formData({
        displayName: " Nadia ",
        email: "NADIA@example.com",
        password: "correct-horse",
        confirmPassword: "correct-horse",
      }),
      "https://titiptin.example/auth/callback",
    );

    expect(client.auth.signUp).toHaveBeenCalledWith({
      email: "nadia@example.com",
      password: "correct-horse",
      options: {
        data: { display_name: "Nadia" },
        emailRedirectTo: "https://titiptin.example/auth/callback",
      },
    });
    expect(result.redirectTo).toBe("/dashboard");
  });

  it("shows the confirmation state when signup has no session", async () => {
    const client = authClient({
      signUp: vi.fn().mockResolvedValue({
        data: { session: null },
        error: null,
      }),
    });

    const result = await handleRegistration(
      client,
      formData({
        displayName: "Nadia",
        email: "nadia@example.com",
        password: "correct-horse",
        confirmPassword: "correct-horse",
      }),
      "https://titiptin.example/auth/callback",
    );

    expect(result.redirectTo).toBeUndefined();
    expect(result.state.status).toBe("success");
    expect(result.state.message).toMatch(/periksa email/i);
  });
});
