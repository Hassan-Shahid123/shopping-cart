import { useEffect, useRef, useState } from "react";
import styles from "./FilterPanel.module.css";

const SEARCH_DEBOUNCE_MS = 350;

export default function FilterPanel({ search, category, minPrice, maxPrice, sortBy, order, onChange }) {
  const [searchValue, setSearchValue] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);
  const debounceRef = useRef(null);

  if (prevSearch !== search) {
    setPrevSearch(search);
    setSearchValue(search);
  }

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, [search]);

  function handleChange(key, value) {
    onChange({ [key]: value });
  }

  function handleSearchChange(e) {
    const value = e.target.value;
    setSearchValue(value);

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onChange({ search: value });
    }, SEARCH_DEBOUNCE_MS);
  }

  return (
    <div className={styles.panel}>
      <input
        className={styles.searchInput}
        type="search"
        placeholder="Search products..."
        value={searchValue}
        onChange={handleSearchChange}
      />
      <div className={styles.filtersRow}>
        <select
          className={styles.input}
          value={category}
          onChange={(e) => handleChange("category", e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="smartphones">Smartphones</option>
          <option value="laptops">Laptops</option>
          <option value="tablets">Tablets</option>
        </select>
        <input
          className={styles.input}
          type="number"
          min="0"
          placeholder="Min price"
          value={minPrice}
          onChange={(e) => handleChange("minPrice", e.target.value)}
        />
        <input
          className={styles.input}
          type="number"
          min="0"
          placeholder="Max price"
          value={maxPrice}
          onChange={(e) => handleChange("maxPrice", e.target.value)}
        />
        <select
          className={styles.input}
          value={sortBy}
          onChange={(e) => handleChange("sortBy", e.target.value)}
        >
          <option value="">Sort by</option>
          <option value="price">Price</option>
          <option value="title">Title</option>
          <option value="id">ID</option>
        </select>
        <select
          className={styles.input}
          value={order}
          onChange={(e) => handleChange("order", e.target.value)}
        >
          <option value="">Order</option>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
    </div>
  );
}
