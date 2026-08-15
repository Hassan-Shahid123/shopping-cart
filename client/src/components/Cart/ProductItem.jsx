import styles from "./ProductItem.module.css";
import { CartContext } from "../CartContext";
import { useContext } from "react";

export default function ProductItem({ item }) {
  const image = item.product.thumbnail;
  const title = item.product.title;
  const price = item.product.price;
  const quantity = item.quantity;

  const { updateQuantity, removeItem } = useContext(CartContext);

  function incrementHandler(id) {
    updateQuantity(id, item.quantity + 1).catch(() => {});
  }

  function decrementHandler(id) {
    updateQuantity(id, item.quantity - 1).catch(() => {});
  }

  function deleteHandler(id) {
    removeItem(id).catch(() => {});
  }

  return (
    <div className={styles.productItem}>
      <div className={styles.imgWrapper}>
        <img src={image} alt="" className={styles.productImg} />
        <span className={styles.title}>{title}</span>
      </div>

      <div className={styles.priceWrapper}>
        <div className={styles.btnWrapper}>
          <button
            className={styles.countBtn}
            onClick={() => decrementHandler(item.product.id)}
          >
            -
          </button>
          <span className={styles.quantity}>{quantity}</span>
          <button
            className={styles.countBtn}
            onClick={() => incrementHandler(item.product.id)}
          >
            +
          </button>
        </div>
        <span className={styles.price}>${price}</span>
      </div>

      <button className={styles.deleteBtn} onClick={() => deleteHandler(item.product.id)}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 -960 960 960"
          width="24px"
          fill="#EA3323"
        >
          <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
        </svg>
      </button>
    </div>
  );
}
