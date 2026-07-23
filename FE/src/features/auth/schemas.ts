import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Masukkan alamat email yang valid.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi.")
    .max(72, "Kata sandi terlalu panjang."),
  next: z.string().optional(),
});

export const registrationSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(1, "Nama tampilan wajib diisi.")
      .max(100, "Nama tampilan maksimal 100 karakter.")
      .refine(
        (value) => !/[\u0000-\u001f\u007f]/u.test(value),
        "Nama tampilan mengandung karakter yang tidak didukung.",
      ),
    email: emailSchema,
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(72, "Kata sandi maksimal 72 karakter."),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi kata sandi tidak cocok.",
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
