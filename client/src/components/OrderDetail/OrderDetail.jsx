import { useEffect, useState, useContext } from "react";
import { Link, useParams } from "react-router";
import Navbar from "../Navbar/Navbar";
import { CartContext } from "../CartContext";
import api from "../../api";
import styles from "./OrderDetail.module.css";

export default function OrderDetail() {
  const { id } = useParams();
  const { clearCart } = useContext(CartContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await api(`/api/orders/${id}`);

        if (!cancelled) {
          setOrder(data.order);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handlePay() {
    setPaying(true);
    setError("");

    try {
      const data = await api(`/api/orders/${id}/pay`, { method: "POST" });
      setOrder(data.order);
      await clearCart().catch(() => {});
    } catch (err) {
      setError(err.message);
    } finally {
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <>
        <Navbar highlight="" />
        <main className={styles.wrapper}>
          <p className={styles.message}>Loading order...</p>
        </main>
      </>
    );
  }

  if (error && !order) {
    return (
      <>
        <Navbar highlight="" />
        <main className={styles.wrapper}>
          <p className={styles.message}>{error}</p>
        </main>
      </>
    );
  }

  const total = Number(order.total).toFixed(2);
  const date = new Date(order.createdAt).toLocaleDateString();
  const hasShipping = order.fullName;

  const paymentLabels = {
    credit_card: "Credit / Debit Card",
    paypal: "PayPal",
    cod: "Cash on Delivery",
  };

  return (
    <>
      <Navbar highlight="" />
      <main className={styles.wrapper}>
        <section className={styles.card}>
          <h2 className={styles.title}>Order #{order.id}</h2>
          {error && <p className={styles.error}>{error}</p>}
          <p className={styles.info}>
            Status: <span className={styles.status}>{order.status}</span>
          </p>
          <p className={styles.info}>Placed on {date}</p>

          <div className={styles.shippingBlock}>
            <h3 className={styles.subtitle}>Shipping</h3>
            {hasShipping ? (
              <>
                <p className={styles.info}>
                  {order.fullName} · {order.phone}
                </p>
                <p className={styles.info}>{order.email}</p>
                <p className={styles.info}>
                  {order.addressLine1}
                  {order.addressLine2 ? `, ${order.addressLine2}` : ""}
                </p>
                <p className={styles.info}>
                  {order.city}, {order.state} {order.postalCode}
                </p>
                <p className={styles.info}>{order.country}</p>
              </>
            ) : (
              <p className={styles.info}>Shipping to: {order.shippingAddress}</p>
            )}
            {order.paymentMethod && (
              <p className={styles.info}>
                Payment:{" "}
                {paymentLabels[order.paymentMethod] || order.paymentMethod}
              </p>
            )}
          </div>

          {order.status === "placed" && (
            <button
              className={styles.payBtn}
              onClick={handlePay}
              disabled={paying}
            >
              {paying ? "Paying..." : "Pay now (mock)"}
            </button>
          )}

          <ul className={styles.items}>
            {order.items.map((item) => (
              <li key={item.product.id} className={styles.itemRow}>
                <span>
                  {item.product.title} x {item.quantity}
                </span>
                <span>${(item.quantity * item.unitPrice).toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <div className={styles.totalRow}>
            <span>Total</span>
            <span>${total}</span>
          </div>

          <Link to="/products" className={styles.continueBtn}>
            Continue Shopping
          </Link>
        </section>
      </main>
    </>
  );
}
