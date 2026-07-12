import styles from "./ProductItem.module.css";
import { CartContext } from "../CartContext";
import { useContext } from "react";

export default function ProductItem({ item }) {
  const image = item.product.thumbnail;
  const title = item.product.title;
  const price = item.product.price;
  const quantity = item.quantity;

  const { cart, setCart } = useContext(CartContext);

  function incrementHandler(id) {
    const item = cart.find((item) => item.product.id === id);
    item.quantity++;
    const newCart = [...cart];
    setCart(newCart);
  }

  function decrementHandler(id) {
    const item = cart.find((item) => item.product.id === id);
    if (item.quantity <= 1) {
      const newCart = cart.filter(item => item.product.id !== id);
      setCart(newCart);
      return;
    }

    item.quantity--;
    const newCart = [...cart];
    setCart(newCart);
  }

  return (
    <div className={styles.productItem}>
      <div className={styles.imgWrapper}>
        <img src={image} alt="" className={styles.productImg} />
        <span className={styles.title}>{title}</span>
      </div>
      <div className={styles.btnWrapper}>
        <button className={styles.countBtn} onClick={() => decrementHandler(item.product.id)}>
          -
        </button>
        <span className={styles.quantity}>{quantity}</span>
        <button className={styles.countBtn} onClick={() => incrementHandler(item.product.id)}>
          +
        </button>
      </div>
      <span className={styles.price}>${price}</span>
      <button className={styles.delBtn}>Delete</button>
    </div>
  );
}
