import { useEffect, useState } from "react";
import { Link } from "react-router";
import Navbar from "../Navbar/Navbar";
import api from "../../api";
import styles from "./Orders.module.css";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await api("/api/orders");

        if (!cancelled) {
          setOrders(data.orders);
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
  }, []);

  return (
    <>
      <Navbar highlight="orders" />
      <main className={styles.wrapper}>
        <h2 className={styles.title}>My Orders</h2>

        {loading && <p className={styles.message}>Loading orders...</p>}
        {error && <p className={styles.message}>{error}</p>}
        {!loading && !error && orders.length === 0 && (
          <div className={styles.emptyCard}>
            <p className={styles.emptyText}>You have no orders yet.</p>
            <Link to="/products" className={styles.shopBtn}>
              Shop Now
            </Link>
          </div>
        )}

        {orders.length > 0 && (
          <ul className={styles.list}>
            {orders.map((order) => (
              <li key={order.id}>
                <Link to={`/orders/${order.id}`} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <span className={styles.orderId}>Order #{order.id}</span>
                    <span className={styles.status}>{order.status}</span>
                  </div>
                  <span className={styles.meta}>
                    {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                    {order.itemCount} item(s)
                  </span>
                  <span className={styles.total}>
                    ${Number(order.total).toFixed(2)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
