import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import ProductDetail from "../src/components/ProductDetail/ProductDetail";
import { CartContext } from "../src/components/CartContext";
import AuthProvider from "../src/components/AuthProvider";
import { MemoryRouter } from "react-router";

const mockProduct = {
  id: 123,
  title: "iPhone 13 Pro",
  description:
    "The iPhone 13 Pro is a cutting-edge smartphone with a powerful camera system, high-performance chip, and stunning display.",
  category: "smartphones",
  price: 1099.99,
  discountPercentage: 9.37,
  rating: 4.12,
  stock: 56,
  tags: ["smartphones", "apple"],

  reviews: [
    {
      rating: 5,
      comment: "Would buy again!",
      date: "2025-04-30T09:41:02.054Z",
      reviewerName: "Christian Perez",
      reviewerEmail: "christian.perez@x.dummyjson.com",
    },
    {
      rating: 3,
      comment: "Not worth the price!",
      date: "2025-04-30T09:41:02.054Z",
      reviewerName: "Liam Gonzalez",
      reviewerEmail: "liam.gonzalez@x.dummyjson.com",
    },
    {
      rating: 5,
      comment: "Very satisfied!",
      date: "2025-04-30T09:41:02.054Z",
      reviewerName: "Tristan Scott",
      reviewerEmail: "tristan.scott@x.dummyjson.com",
    },
  ],

  images: [
    "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp",
    "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp",
    "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/3.webp",
  ],

  thumbnail:
    "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
};

describe("Product Detail page renders correctly", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockProduct),
        }),
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders product", async () => {
    render(
      <AuthProvider>
        <CartContext value={{ cart: [], addToCart: vi.fn() }}>
          <MemoryRouter>
            <ProductDetail />
          </MemoryRouter>
        </CartContext>
      </AuthProvider>,
    );

    expect(await screen.findAllByText(/iPhone 13 Pro/i)).not.toBeNull();
    expect(await screen.findByText(/1099.99/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Not worth the price!/i),
    ).toBeInTheDocument();
  });
});
