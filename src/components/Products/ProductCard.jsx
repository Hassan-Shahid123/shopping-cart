import styles from "./ProductCard.module.css";
import { CartContext } from "../CartContext";
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { cart, setCart } = useContext(CartContext);

  const [quantity, setQuantity] = useState(1);
  const img = product.thumbnail;
  const title = product.title;
  const price = product.price;

  function handleChange(e) {
    setQuantity(Number(e.target.value));
  }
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

  function increment() {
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
      <img src={img} alt="" className={styles.productImg} onClick={() => route(product.id)}/>
      <div className={styles.infoWrapper}>
        <Link className={styles.productTitle} to={`/products/${product.id}`}>{title}</Link>
        <p className={styles.productPrice}>${price}</p>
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
