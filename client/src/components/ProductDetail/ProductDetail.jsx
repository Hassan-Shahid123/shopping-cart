import { useParams } from "react-router";
import Navbar from "../Navbar/Navbar";
import { useState, useEffect, useContext } from "react";
import styles from "./ProductDetail.module.css";
import { CartContext } from "../CartContext";
import { AuthContext } from "../AuthContext";
import StarIcon from "./StarIcon";
import ProductCard from "../Products/ProductCard";
import api from "../../api";
import { Heart } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [product, setData] = useState({});
  const [related, setRelated] = useState([]);

  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [quantity, setQuantity] = useState(1);
  const [selectedImg, setSelectedImg] = useState("");
  const [wishlisted, setWishlisted] = useState(false);
  const [reviewsKey, setReviewsKey] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function addHandler() {
    if (quantity <= 0) return;

    try {
      await addToCart(product, quantity);
      setQuantity(1);
    } catch {
      // Ignore add-to-cart failures.
    }
  }

  function handleChange(e) {
    setQuantity(Number(e.target.value));
  }

  function increment() {
    setQuantity((quantity) => quantity + 1);
  }

  function decrement() {
    setQuantity((quantity) => {
      if (quantity <= 1) return quantity;

      return quantity - 1;
    });
  }

  useEffect(() => {
    let cancelled = false;

    async function loadWishlistState() {
      try {
        const data = await api("/api/wishlist");
        const ids = (data.products || []).map((p) => p.id);

        if (!cancelled) {
          setWishlisted(ids.includes(Number(id)));
        }
      } catch {
        // Ignore wishlist fetch failures.
      }
    }

    loadWishlistState();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function toggleWishlist() {
    try {
      if (wishlisted) {
        await api(`/api/wishlist/${product.id}`, { method: "DELETE" });
        setWishlisted(false);
      } else {
        await api("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });
        setWishlisted(true);
      }
    } catch {
      // Ignore wishlist failures.
    }
  }

  useEffect(() => {
    async function fetchData() {
      const res = await fetch(`/api/products/${id}`);
      if (res.status >= 400)
        throw new Error("An error occured while fetching product details");

      const response = await res.json();
      setData(response);
      setLoading(false);
      setSelectedImg(response.images[0]);
    }

    fetchData().catch((err) => {
      setError(err);
      setLoading(false);
    });
  }, [id, reviewsKey]);

  useEffect(() => {
    let cancelled = false;

    async function loadRelated() {
      try {
        const res = await fetch(`/api/products/${id}/related`);
        if (res.status >= 400) return;

        const data = await res.json();

        if (!cancelled) {
          setRelated(data.products || []);
        }
      } catch {
        // Ignore related products failures.
      }
    }

    loadRelated();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError("");
    setSubmitting(true);

    try {
      await api(`/api/products/${id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });

      setReviewComment("");
      setReviewRating(5);
      setReviewsKey((key) => key + 1);
    } catch (err) {
      setReviewError(err.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return (
    <div className={styles.spinnerWrapper}>
      <div className={`${styles.loadingSpinner}`}></div>
    </div>
  );
  if (error) return <p>{error}</p>;

  return (
    <>
      <Navbar highlight="products" />
      <main className={styles.productPage}>
        <article className={styles.productSection}>
          <div className={styles.galleryWrapper}>
            <img
              src={selectedImg}
              alt="Product Image"
              className={styles.productImg}
            />

            <div className={styles.gallery}>
              {product.images.map((src) => {
                return (
                  <img
                    key={src}
                    src={src}
                    className={`${styles.galleryImg} ${selectedImg === src ? styles.selected : ""}`}
                    onClick={() => setSelectedImg(src)}
                  />
                );
              })}
            </div>
          </div>

          <section className={styles.productDetail}>
            <div className={styles.infoWrapper}>
              <div className={styles.titleWrapper}>
                <span className={styles.title}>{product.title}</span>
                <span className={styles.price}>${product.price}</span>
              </div>
              <p className={styles.desc}>{product.description}</p>
              <div className={styles.tagWrapper}>
                {product.tags.map((tag) => (
                  <span key={tag} className={styles.tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.addWrapper}>
              <div className={styles.btnWrapper}>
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
              <button
                className={`${styles.heartBtn} ${wishlisted ? styles.heartActive : ""}`}
                onClick={toggleWishlist}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  size={26}
                  strokeWidth={2}
                  fill={wishlisted ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              </button>
            </div>
          </section>
        </article>

        <section className={styles.reviewSection}>
          <h2>Reviews</h2>
          <hr />
          <div className={styles.reviewWrapper}>
            {product.reviews.map((review, index) => (
              <div className={styles.review}>
                <div className={styles.reviewLine}>
                  <div className={styles.reviewInfoWrapper}>
                    <span className={styles.reviewName}>
                      {review.reviewerName}
                    </span>
                    <span className={styles.reviewDate}>
                      {new Date(review.date).toLocaleDateString()}
                    </span>
                  </div>

                  <div className={styles.starWrapper}>
                    <span className={styles.rating}>
                      {review.rating.toFixed(1)}
                    </span>
                    <div className={styles.stars}>
                      {[...Array(5)].map((_, index) => (
                      <StarIcon
                        key={index}
                        isFilled={index < review.rating ? true : false}
                      />
                    ))}
                    </div>
                    <StarIcon isFilled={true} show={false} />
                  </div>
                </div>
                <p>{review.comment}</p>
                {index !== product.reviews.length - 1 && <hr />}
              </div>
            ))}
          </div>

          {user && (
            <form className={styles.reviewForm} onSubmit={handleReviewSubmit}>
              <h3>Write a review</h3>
              <div className={styles.ratingPicker}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={styles.starBtn}
                    onClick={() => setReviewRating(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  >
                    <StarIcon isFilled={star <= reviewRating} />
                  </button>
                ))}
              </div>
              <textarea
                className={styles.reviewInput}
                rows="4"
                placeholder="Share your experience with this product..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                required
              />
              {reviewError && <p className={styles.reviewError}>{reviewError}</p>}
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={submitting || !reviewComment.trim()}
              >
                {submitting ? "Submitting..." : "Submit review"}
              </button>
            </form>
          )}
        </section>

        {related.length > 0 && (
          <section className={styles.relatedSection}>
            <h2>You may also like</h2>
            <div className={styles.relatedList}>
              {related.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
