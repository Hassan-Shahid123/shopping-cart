import { screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect } from "vitest";
import { renderWithRouter } from "./utils";

describe("Navigation", () => {
  it("navigates to the products page", async () => {
    const { user } = renderWithRouter("/");

    await user.click(screen.getByRole("link", { name: /products/i }));

    expect(await screen.getByText(/smartphones/i)).toBeInTheDocument();
  });

  it("navigates to cart page", async () => {
    const { user } = renderWithRouter("/");
    await user.click(screen.getByRole("link", { name: /cart/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });
});
