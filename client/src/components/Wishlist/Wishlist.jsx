import { useEffect, useState } from "react";
import { Link } from "react-router";
import Navbar from "../Navbar/Navbar";
import ProductCard from "../Products/ProductCard";
import api from "../../api";
import styles from "./Wishlist.module.css";

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await api("/api/wishlist");

        if (!cancelled) {
          setProducts(data.products);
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

  function handleRemove(productId) {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }

  return (
    <>
      <Navbar highlight="wishlist" />
      <main className={styles.wrapper}>
        <h2 className={styles.title}>Wishlist</h2>

        {loading && <p className={styles.message}>Loading wishlist...</p>}
        {error && <p className={styles.message}>{error}</p>}
        {!loading && !error && products.length === 0 && (
          <div className={styles.emptyCard}>
            <p className={styles.emptyText}>Your wishlist is empty.</p>
            <Link to="/products" className={styles.shopBtn}>
              Browse Products
            </Link>
          </div>
        )}

        {products.length > 0 && (
          <div className={styles.grid}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted
                onRemoveWishlist={handleRemove}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
