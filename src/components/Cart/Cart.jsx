import { useContext } from "react";
import { CartContext } from "../CartContext.jsx";
import styles from "./Cart.module.css";
import ProductItem from "./ProductItem.jsx";
import Navbar from "../Navbar/Navbar.jsx";
import { Link } from "react-router";

export default function Cart() {
  const { cart, setCart } = useContext(CartContext);

  function clearCart() {
    setCart([]);
  }

  const totalFloat = cart.reduce(
    (total, item) => total + item.quantity * item.product.price,
    0,
  );
  const total = totalFloat.toFixed(2);

  if (cart.length === 0) {
    return (
      <>
        <Navbar highlight="cart" />
        <main className={styles.emptyCart}>
          <div className={styles.emptyContainer}>
            <h2>Your cart is empty</h2>
            <Link to="/products" className={styles.shopBtn}>
              Shop Now
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar highlight="cart" />
      <main className={styles.cartContainer}>
        <section className={styles.cartSection}>
          <div className={styles.headingWrapper}>
            <h2 className={styles.cartHeading}>Cart</h2>
            <button className={styles.clearBtn} onClick={clearCart}>
              Clear Cart
            </button>
          </div>
          <div className={styles.productItems}>
            {cart.map((item) => {
              return <ProductItem key={item.product.id} item={item} />;
            })}
          </div>
        </section>

        <section className={styles.totalSection}>
          <span className={styles.totalHeader}>Promo code</span>
          <div className={styles.inputWrapper} tabIndex="0">
            <input
              type="text"
              className={styles.promoInput}
              placeholder="Type here..."
            />
            <button className={styles.applyBtn}>Apply</button>
          </div>

          <hr className={styles.separator} />

          <div className={styles.totalWrapper}>
            <div className={`${styles.totalRow} ${styles.lightText}`}>
              <span>Subtotal</span>
              <span>${total}</span>
            </div>
            <div className={`${styles.totalRow} ${styles.lightText}`}>
              <span>Discount</span>
              <span>$0.00</span>
            </div>
            <div className={styles.totalRow}>
              <span>Total</span>
              <span>${total}</span>
            </div>
            <button className={styles.checkoutBtn}>Continue to Checkout</button>
          </div>
        </section>
      </main>
    </>
  );
}
