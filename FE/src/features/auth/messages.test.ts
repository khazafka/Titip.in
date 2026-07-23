import { describe, expect, it } from "vitest";

import { mapAuthError } from "./messages";

describe("mapAuthError", () => {
  it.each([
    ["invalid_credentials", "Email atau kata sandi tidak sesuai."],
    ["email_not_confirmed", "Konfirmasi email Anda sebelum masuk."],
    ["user_already_exists", "Email ini sudah terdaftar."],
    [
      "over_email_send_rate_limit",
      "Terlalu banyak email dikirim. Coba lagi beberapa saat.",
    ],
  ])("maps %s to stable Indonesian copy", (code, message) => {
    expect(mapAuthError({ code, message: "backend detail" })).toBe(message);
  });

  it("does not expose an unknown backend error", () => {
    expect(
      mapAuthError({
        code: "unknown",
        message: "sensitive internal backend detail",
      }),
    ).toBe("Autentikasi gagal. Silakan coba lagi.");
  });
});
