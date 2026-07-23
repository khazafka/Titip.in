export type AuthErrorLike = {
  code?: string;
  message?: string;
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "Email atau kata sandi tidak sesuai.",
  email_not_confirmed: "Konfirmasi email Anda sebelum masuk.",
  user_already_exists: "Email ini sudah terdaftar.",
  email_exists: "Email ini sudah terdaftar.",
  over_email_send_rate_limit:
    "Terlalu banyak email dikirim. Coba lagi beberapa saat.",
  signup_disabled: "Pendaftaran sedang tidak tersedia.",
  weak_password: "Kata sandi belum memenuhi persyaratan keamanan.",
};

export function mapAuthError(error: AuthErrorLike): string {
  if (error.code && ERROR_MESSAGES[error.code]) {
    return ERROR_MESSAGES[error.code];
  }

  return "Autentikasi gagal. Silakan coba lagi.";
}
