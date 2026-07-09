import { useEffect, useState } from "react";
import Navbar from "../Navbar/Navbar";
import styles from "./Products.module.css";
import ProductCard from "./ProductCard";

function useData(url) {
  const [data, setData] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      fetch(url)
        .then((res) => {
          if (res.status >= 400) throw new Error("An error occured.");

          return res.json();
        })
        .then((res) => setData({ products: res.products, total: res.total }))
        .catch((err) => setError(err))
        .finally(() => setLoading(false));
    }

    fetchData();
  }, [url]);

  return { data, loading, error };
}

export default function Products() {
  const {
    data: phoneData,
    loading: phoneLoading,
    error: phoneError,
  } = useData(
    "https://dummyjson.com/products/category/smartphones?select=title,price,thumbnail&limit=8",
  );
  const {
    data: laptopData,
    loading: laptopLoading,
    error: laptopError,
  } = useData(
    "https://dummyjson.com/products/category/laptops?select=title,price,thumbnail",
  );
  const {
    data: tabletData,
    loading: tabletLoading,
    error: tabletError,
  } = useData(
    "https://dummyjson.com/products/category/tablets?select=title,price,thumbnail",
  );

  return (
    <>
      <Navbar highlight="products" />
      <main>
        <section className={styles.productSection}>
          <h2>Smartphones</h2>
          {phoneLoading && <h3 className={styles.spacedText}>Loading...</h3>}
          {phoneError && <h3 className={styles.spacedText}>{phoneError}</h3>}
          {phoneData && (
            <div className={styles.productList}>
              {phoneData.products.map((product) => {
                return (
                  <ProductCard key={product.id} product={product} />
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.productSection}>
          <h2>Laptops</h2>
          {laptopLoading && <h3 className={styles.spacedText}>Loading...</h3>}
          {laptopError && <h3 className={styles.spacedText}>{laptopError}</h3>}
          {laptopData && (
            <div className={styles.productList}>
              {laptopData.products.map((product) => {
                return (
                  <ProductCard key={product.id} product={product} />
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.productSection}>
          <h2>Tablets</h2>
          {tabletLoading && <h3 className={styles.spacedText}>Loading...</h3>}
          {tabletError && <h3 className={styles.spacedText}>{tabletError}</h3>}
          {tabletData && (
            <div className={styles.productList}>
              {tabletData.products.map((product) => {
                return (
                  <ProductCard key={product.id} product={product} />
                );
              })}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
