import { useState, useEffect, useContext } from "react";
import { CartContext } from "./CartContext";
import { AuthContext } from "./AuthContext";
import api from "../api";
import { toast } from "sonner";

export default function CartProvider({ children }) {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (!user) {
        setCart([]);
        return;
      }

      setLoading(true);

      try {
        const data = await api("/api/cart");

        if (!cancelled) {
          setCart(data.items);
        }
      } catch {
        // Leave the cart empty if the request fails.
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    hydrate();

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function addToCart(product, quantity) {
    try {
      const data = await api("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity }),
      });

      setCart(data.items);
      toast.success(`${product.title} added to cart`);
    } catch (err) {
      toast.error(err.message || "Could not add item to cart");
      throw err;
    }
  }

  async function updateQuantity(productId, quantity) {
    if (quantity < 1) {
      await removeItem(productId);
      return;
    }

    const data = await api(`/api/cart/${productId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });

    setCart(data.items);
  }

  async function removeItem(productId) {
    const data = await api(`/api/cart/${productId}`, { method: "DELETE" });

    setCart(data.items);
  }

  async function clearCart() {
    const data = await api("/api/cart", { method: "DELETE" });

    setCart(data.items);
  }

  return (
    <CartContext
      value={{
        cart,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext>
  );
}
