import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Navbar from "../Navbar/Navbar";
import styles from "./Products.module.css";
import ProductCard from "./ProductCard";
import FilterPanel from "./FilterPanel";
import api from "../../api";

const CATEGORY_NAMES = {
  smartphones: "Smartphones",
  laptops: "Laptops",
  tablets: "Tablets",
};

function buildQuery({ search, category, minPrice, maxPrice, sortBy, order }) {
  const query = new URLSearchParams();

  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (minPrice) query.set("minPrice", minPrice);
  if (maxPrice) query.set("maxPrice", maxPrice);
  if (sortBy) query.set("sortBy", sortBy);
  if (order) query.set("order", order);

  query.set("limit", "8");

  return query.toString();
}

function ProductSection({ title, url, wishlistIds, onToggleWishlist }) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (!url) return;

    let cancelled = false;

    fetch(url)
      .then((res) => {
        if (res.status >= 400) throw new Error("An error occured.");

        return res.json();
      })
      .then((res) => {
        if (!cancelled) {
          setProducts(res.products || []);
          setTotal(res.total || 0);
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
  }, [url]);

  async function loadMore() {
    const separator = url.includes("?") ? "&" : "?";
    setLoadingMore(true);

    try {
      const res = await fetch(`${url}${separator}skip=${products.length}`);

      if (res.status >= 400) throw new Error("An error occured.");

      const data = await res.json();

      setProducts((prev) => [...prev, ...(data.products || [])]);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  const hasMore = products.length > 0 && products.length < total;

  return (
    <section className={styles.productSection}>
      <h2>{title}</h2>
      {loading && <div className={styles.loadingSpinner}></div>}
      {error && <h3 className={styles.spacedText}>{error}</h3>}
      {!loading && products.length > 0 && (
        <>
          <div className={styles.productList}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.has(product.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
          {hasMore && (
            <button
              className={styles.loadMoreBtn}
              onClick={loadMore}
              disabled={loadingMore}
            >
              {loadingMore ? "Loading..." : "Load more"}
            </button>
          )}
        </>
      )}
    </section>
  );
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sortBy = searchParams.get("sortBy") || "";
  const order = searchParams.get("order") || "";

  const isFiltering = Boolean(
    search || category || minPrice || maxPrice || sortBy || order,
  );

  const singleUrl = isFiltering
    ? `/api/products?${buildQuery({ search, category, minPrice, maxPrice, sortBy, order })}`
    : null;

  const [wishlistIds, setWishlistIds] = useState(new Set());

  useEffect(() => {
    let cancelled = false;

    api("/api/wishlist")
      .then((data) => {
        if (!cancelled) {
          setWishlistIds(new Set((data.products || []).map((p) => p.id)));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  function updateParams(updates) {
    const next = new URLSearchParams(searchParams);

    for (const [key, value] of Object.entries(updates)) {
      if (value === "" || value == null) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }

    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  function handleToggleWishlist(productId, nextState) {
    setWishlistIds((prev) => {
      const next = new Set(prev);

      if (nextState) {
        next.add(productId);
      } else {
        next.delete(productId);
      }

      return next;
    });
  }

  const singleHeading = search
    ? `Search results for "${search}"`
    : category
      ? CATEGORY_NAMES[category] || category
      : "All Products";

  const sectionProps = {
    wishlistIds,
    onToggleWishlist: handleToggleWishlist,
  };

  return (
    <>
      <Navbar highlight="products" />
      <main>
        <FilterPanel
          search={search}
          category={category}
          minPrice={minPrice}
          maxPrice={maxPrice}
          sortBy={sortBy}
          order={order}
          onChange={updateParams}
        />
        {isFiltering && (
          <div className={styles.filterBar}>
            <button className={styles.clearBtn} onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}

        {isFiltering ? (
          <ProductSection
            key={singleUrl}
            title={singleHeading}
            url={singleUrl}
            {...sectionProps}
          />
        ) : (
          <>
            <ProductSection
              key="/api/products/category/smartphones?limit=8"
              title="Smartphones"
              url="/api/products/category/smartphones?limit=8"
              {...sectionProps}
            />
            <ProductSection
              key="/api/products/category/laptops?limit=8"
              title="Laptops"
              url="/api/products/category/laptops?limit=8"
              {...sectionProps}
            />
            <ProductSection
              key="/api/products/category/tablets?limit=8"
              title="Tablets"
              url="/api/products/category/tablets?limit=8"
              {...sectionProps}
            />
          </>
        )}
      </main>
    </>
  );
}
