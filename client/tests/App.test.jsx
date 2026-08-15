import { screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderWithRouter } from "./utils";

describe("Navigation", () => {
  beforeEach(() => {
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 1, name: "Test User", email: "test@example.com", role: "customer" }),
    );

    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ items: [], products: [], total: 0 }),
        }),
      ),
    );
  });

  afterEach(() => {
    localStorage.removeItem("auth_user");
    vi.unstubAllGlobals();
  });

  it("navigates to the products page", async () => {
    const { user } = renderWithRouter("/");

    await user.click(screen.getByRole("link", { name: /products/i }));

    expect(
      screen.getByRole("heading", { name: "Smartphones" }),
    ).toBeInTheDocument();
  });

  it("navigates to cart page", async () => {
    const { user } = renderWithRouter("/");
    await user.click(screen.getByRole("link", { name: /cart/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });
});
