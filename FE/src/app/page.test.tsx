import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("Home", () => {
  it("links to real auth entry points without claiming session features are complete", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "TitipTin" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Fondasi akun tersedia")).toBeInTheDocument();
    expect(
      screen.getByText(/fitur sesi masih menyusul/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(
      screen.getAllByRole("link", { name: /buat akun|mulai sekarang/i }),
    ).not.toHaveLength(0);
    expect(screen.queryByText(/siap produksi/i)).not.toBeInTheDocument();
  });
});
