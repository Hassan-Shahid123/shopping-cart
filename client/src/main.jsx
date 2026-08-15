import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { Toaster } from "sonner";
import "./index.css";
import routes from "./routes.jsx";
import CartProvider from "./components/CartProvider.jsx";
import AuthProvider from "./components/AuthProvider.jsx";

const router = createBrowserRouter(routes);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
    <Toaster richColors position="bottom-right" />
  </StrictMode>,
);
