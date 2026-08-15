import styles from "./Navbar.module.css";
import { Link, useNavigate } from "react-router";
import { CartContext } from "../CartContext";
import { AuthContext } from "../AuthContext";
import { useContext } from "react";
import {
  ShoppingBag,
  Home,
  Package,
  ShoppingCart,
  Heart,
  User,
  LogOut,
  LogIn,
  UserPlus,
  ShoppingBag as BrandIcon,
} from "lucide-react";

function calculateQuantity(cart) {
  let quantity = 0;
  for (const item of cart) {
    quantity += item.quantity;
  }
  return quantity;
}

export default function Navbar({ highlight }) {
  const { cart } = useContext(CartContext);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const quantity = calculateQuantity(cart);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className={styles.navbar}>
      <div className={styles.brand}>
        <Link to="/" className={styles.brandLink}>
          <BrandIcon size={26} strokeWidth={2.2} className={styles.brandIcon} />
          <span className={styles.brandName}>ShopHub</span>
        </Link>
      </div>
      <div className={styles.mainSection}>
        <Link
          to="/"
          className={`${styles.link} ${highlight === "home" ? styles.active : ""}`}
        >
          <Home size={18} strokeWidth={2} />
          Home
        </Link>
        {user && (
          <>
            <Link
              to="/products"
              className={`${styles.link} ${highlight === "products" ? styles.active : ""}`}
            >
              <Package size={18} strokeWidth={2} />
              Products
            </Link>
            <Link
              to="/cart"
              className={`${styles.link} ${highlight === "cart" ? styles.active : ""}`}
            >
              <span className={styles.cartLabel}>
                <ShoppingCart size={18} strokeWidth={2} />
                Cart
              </span>
              {quantity > 0 && (
                <span className={styles.badge}>{quantity}</span>
              )}
            </Link>
          </>
        )}
      </div>
      <div className={styles.authSection}>
        {user ? (
          <>
            <Link
              to="/account"
              className={`${styles.link} ${highlight === "account" ? styles.active : ""}`}
            >
              <User size={18} strokeWidth={2} />
              {user.name}
            </Link>
            <Link
              to="/orders"
              className={`${styles.link} ${highlight === "orders" ? styles.active : ""}`}
            >
              <ShoppingBag size={18} strokeWidth={2} />
              Orders
            </Link>
            <Link
              to="/wishlist"
              className={`${styles.link} ${highlight === "wishlist" ? styles.active : ""}`}
            >
              <Heart size={18} strokeWidth={2} />
              Wishlist
            </Link>
            <button className={styles.linkButton} onClick={handleLogout}>
              <LogOut size={18} strokeWidth={2} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={`${styles.link} ${highlight === "login" ? styles.active : ""}`}
            >
              <LogIn size={18} strokeWidth={2} />
              Login
            </Link>
            <Link
              to="/register"
              className={`${styles.link} ${highlight === "register" ? styles.active : ""}`}
            >
              <UserPlus size={18} strokeWidth={2} />
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
