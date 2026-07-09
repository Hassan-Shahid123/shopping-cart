import { Link } from "react-router";
import styles from "./ErrorPage.module.css";

export default function ErrorPage() {
  return (
    <div className={styles.errorDiv}>
      <h2 className={styles.errorText}>This page doesn't exist</h2>
      <Link to="/">You can go back to the main page by clicking here</Link>
    </div>
  );
}
