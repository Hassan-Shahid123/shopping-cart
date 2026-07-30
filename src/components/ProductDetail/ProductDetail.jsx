import { useParams } from "react-router";
import Navbar from "../Navbar/Navbar";
import { useState, useEffect, useContext } from "react";
import styles from "./ProductDetail.module.css";
import { CartContext } from "../CartContext";
import StarIcon from "./StarIcon";

export default function ProductDetail() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [product, setData] = useState({});

  const { cart, setCart } = useContext(CartContext);
  const [quantity, setQuantity] = useState(1);
  const [selectedImg, setSelectedImg] = useState("");

  function addHandler() {
    if (quantity <= 0) return;

    const existingProduct = cart.find((item) => item.product.id === product.id);
    if (existingProduct) {
      const newCart = [...cart];
      existingProduct.quantity += quantity;
      setCart(newCart);
    } else {
      const newProduct = { product, quantity };
      setCart([...cart, newProduct]);
    }

    setQuantity(1);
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
    async function fetchData() {
      const res = await fetch(`https://dummyjson.com/products/${id}`);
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
  }, [id]);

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
        </section>
      </main>
    </>
  );
}
