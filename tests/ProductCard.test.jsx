import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { CartContext } from "../src/components/CartContext";
import { MemoryRouter } from "react-router";
import ProductCard from "../src/components/Products/ProductCard";

describe("Products Card", () => {
  const product = {
    id: 1,
    title: "iPhone",
    price: 999,
    thumbnail: "iphone.jpg",
  };

  it("increments product quantity", async () => {
    const user = userEvent.setup();
    render(
      <CartContext value={{ cart: [], setCart: vi.fn() }}>
        <MemoryRouter>
          <ProductCard product={product} />
        </MemoryRouter>
      </CartContext>,
    );

    await user.click(
      screen.getByRole("button", { name: /increase quantity/i }),
    );
    expect(screen.getByRole("spinbutton")).toHaveValue(2);
  });

  it("decrements product quantity", async () => {
    const user = userEvent.setup();
    render(
      <CartContext value={{ cart: [], setCart: vi.fn() }}>
        <MemoryRouter>
          <ProductCard product={product} />
        </MemoryRouter>
      </CartContext>,
    );

    await user.click(
      screen.getByRole("button", { name: /increase quantity/i }),
    );
    await user.click(
      screen.getByRole("button", { name: /decrease quantity/i }),
    );
    expect(screen.getByRole("spinbutton")).toHaveValue(1);
  });

  it("adds product to cart", async () => {
    const user = userEvent.setup();
    const setCart = vi.fn();
    render(
      <CartContext value={{ cart: [], setCart }}>
        <MemoryRouter>
          <ProductCard product={product} />
        </MemoryRouter>
      </CartContext>,
    );

    await user.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(setCart).toHaveBeenCalledWith([{ product, quantity: 1 }]);
  });
});