import styles from "./ProductCard.module.css";
import { CartContext } from "../CartContext";
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../../api";
import StarIcon from "../ProductDetail/StarIcon";
import { Heart } from "lucide-react";

export default function ProductCard({ product, isWishlisted = false, onRemoveWishlist, onToggleWishlist }) {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(isWishlisted);
  const [prevWishlisted, setPrevWishlisted] = useState(isWishlisted);

  if (prevWishlisted !== isWishlisted) {
    setPrevWishlisted(isWishlisted);
    setWishlisted(isWishlisted);
  }
  const img = product.thumbnail;
  const title = product.title;
  const price = product.price;

  function handleChange(e) {
    setQuantity(Number(e.target.value));
  }
  async function addHandler() {
    if (quantity <= 0) return;

    try {
      await addToCart(product, quantity);
      setQuantity(1);
    } catch {
      // Ignore add-to-cart failures.
    }
  }

  async function toggleWishlist() {
    try {
      if (wishlisted) {
        await api(`/api/wishlist/${product.id}`, { method: "DELETE" });
        setWishlisted(false);
        if (onToggleWishlist) onToggleWishlist(product.id, false);
        if (onRemoveWishlist) onRemoveWishlist(product.id);
      } else {
        await api("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });
        setWishlisted(true);
        if (onToggleWishlist) onToggleWishlist(product.id, true);
      }
    } catch {
      // Ignore wishlist failures.
    }
  }

  function increment() {
    if(quantity >= 10)
      return;
    setQuantity((quantity) => quantity + 1);
  }

  function decrement() {
    setQuantity((quantity) => {
      if (quantity <= 1) return quantity;

      return quantity - 1;
    });
  }

  // to go to product detail page
  function route(id) {
    navigate(`/products/${id}`);
  }

  return (
    <div className={styles.productCard}>
      <button
        className={`${styles.heartBtn} ${wishlisted ? styles.heartActive : ""}`}
        onClick={toggleWishlist}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart
          size={22}
          strokeWidth={2.2}
          fill={wishlisted ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
      <img src={img} alt="" className={styles.productImg} onClick={() => route(product.id)}/>
      <div className={styles.infoWrapper}>
        <Link className={styles.productTitle} to={`/products/${product.id}`}>{title}</Link>
        <p className={styles.productPrice}>${price}</p>
        {product.rating != null && (
          <div className={styles.ratingWrapper}>
            <div className={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon
                  key={star}
                  isFilled={star <= Math.round(product.rating)}
                />
              ))}
            </div>
            <span className={styles.ratingValue}>{product.rating}</span>
            {product.ratingCount > 0 && (
              <span className={styles.ratingCount}>({product.ratingCount})</span>
            )}
          </div>
        )}
      </div>

      <hr className={styles.separator} />

      <div className={styles.controlsWrapper}>
        <div className={`${styles.btnWrapper}`}>
          <button
            className={styles.countBtn}
            onClick={decrement}
            aria-label="Decrease quantity"
          >
            &minus;
          </button>
          <input
            type="number"
            className={styles.numInput}
            value={quantity}
            onChange={handleChange}
            onFocus={(e) => e.target.select()}
            min="1"
            max={10}
          />
          <button
            className={styles.countBtn}
            onClick={increment}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <button className={styles.addBtn} onClick={addHandler}>
          Add to Cart
        </button>
      </div>
    </div>
  );
}
