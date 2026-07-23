import { describe, expect, it } from "vitest";

import { parsePublicEnvironment } from "./public";

describe("parsePublicEnvironment", () => {
  it("accepts the public Supabase and application variables", () => {
    const environment = parsePublicEnvironment({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_AI_ENABLED: "true",
      NEXT_PUBLIC_AI_MODEL_ID: "onnx-community/Qwen2.5-0.5B-Instruct",
    });

    expect(environment.NEXT_PUBLIC_SUPABASE_URL).toBe(
      "https://example.supabase.co",
    );
    expect(environment.NEXT_PUBLIC_AI_ENABLED).toBe(true);
  });

  it("rejects missing or unsafe public configuration", () => {
    expect(() =>
      parsePublicEnvironment({
        NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      }),
    ).toThrow();
  });
});
