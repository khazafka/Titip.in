import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("Home", () => {
  it("presents the verified Phase 1 scaffold without claiming product features are complete", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "TitipTin" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Fondasi proyek")).toBeInTheDocument();
    expect(
      screen.getByText(/fitur utama masih menunggu implementasi/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/siap produksi/i)).not.toBeInTheDocument();
  });
});
