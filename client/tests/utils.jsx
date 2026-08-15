import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  createMemoryRouter,
  RouterProvider,
} from "react-router";
import routes from "../src/routes";
import CartProvider from "../src/components/CartProvider";
import AuthProvider from "../src/components/AuthProvider";

export function renderWithRouter(initialRoute = "/") {
  const router = createMemoryRouter(routes, {
    initialEntries: [initialRoute],
  });

  return {
    user: userEvent.setup(),
    router,
    ...render(
      <AuthProvider>
        <CartProvider>
          <RouterProvider router={router} />
        </CartProvider>
      </AuthProvider>
    ),
  };
}