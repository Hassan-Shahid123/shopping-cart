import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import Navbar from "../Navbar/Navbar";
import styles from "./AdminProducts.module.css";
import api from "../../api";

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/products?limit=100")
      .then((res) => {
        if (res.status >= 400) throw new Error("An error occured.");

        return res.json();
      })
      .then((res) => {
        if (!cancelled) {
          setProducts(res.products || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) {
      return;
    }

    setDeleting(product.id);
    setError("");

    try {
      await api(`/api/products/${product.id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <>
      <Navbar highlight="admin" />
      <main className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.heading}>Products</h2>
          <button
            className={styles.addBtn}
            onClick={() => navigate("/admin/products/new")}
          >
            Add Product
          </button>
        </div>

        {error && <p className={styles.error}>{error}</p>}
        {loading && <div className={styles.loadingSpinner}></div>}

        {!loading && products.length === 0 && !error && (
          <p className={styles.empty}>
            No products yet. Click "Add Product" to create one.
          </p>
        )}

        {!loading && products.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Image</th>
                <th>Title</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>
                    <img
                      src={product.thumbnail}
                      alt=""
                      className={styles.thumb}
                    />
                  </td>
                  <td>{product.title}</td>
                  <td>${product.price}</td>
                  <td className={styles.actions}>
                    <Link
                      className={styles.editBtn}
                      to={`/admin/products/${product.id}/edit`}
                    >
                      Edit
                    </Link>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(product)}
                      disabled={deleting === product.id}
                    >
                      {deleting === product.id ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </>
  );
}
