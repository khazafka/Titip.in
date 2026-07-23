import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { AuthActionState } from "@/features/auth/action-handlers";

import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

async function action(): Promise<AuthActionState> {
  return {
    status: "idle",
    message: null,
    fieldErrors: {},
  };
}

describe("LoginForm", () => {
  it("renders the required accessible login controls and safe next field", () => {
    const { container } = render(
      <LoginForm action={action} next="/dashboard" />,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "autocomplete",
      "email",
    );
    expect(screen.getByLabelText("Kata sandi")).toHaveAttribute(
      "autocomplete",
      "current-password",
    );
    expect(
      screen.getByRole("button", { name: "Masuk" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /buat akun/i }),
    ).toHaveAttribute("href", "/register");
    expect(
      container.querySelector('input[name="next"]'),
    ).toHaveValue("/dashboard");
  });
});

describe("RegisterForm", () => {
  it("renders every required registration field and password guidance", () => {
    render(<RegisterForm action={action} />);

    expect(screen.getByLabelText("Nama tampilan")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Kata sandi")).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
    expect(screen.getByLabelText("Konfirmasi kata sandi")).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
    expect(screen.getByText(/minimal 8 karakter/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Buat akun" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /masuk/i })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
