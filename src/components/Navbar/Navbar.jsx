import styles from "./Navbar.module.css";
import { Link } from "react-router";
import { CartContext } from "../CartContext";
import { useContext } from "react";

function calculateQuantity(cart) {
  let quantity = 0;
  for (const item of cart) {
    quantity += item.quantity;
  }
  return quantity;
}

export default function Navbar({ highlight }) {
  const { cart, setCart } = useContext(CartContext);
  const quantity = calculateQuantity(cart);

  return (
    <nav className={styles.navbar}>
      <Link
        to="/"
        className={`${styles.link} ${highlight === "home" ? styles.active : ""}`}
      >
        Home
      </Link>
      <Link
        to="/products"
        className={`${styles.link} ${highlight === "products" ? styles.active : ""}`}
      >
        Products
      </Link>
      <Link
        to="/cart"
        className={`${styles.link} ${highlight === "cart" ? styles.active : ""}`}
      >
        Cart {(quantity > 0) && <span>({quantity})</span>}
      </Link>
    </nav>
  );
}
