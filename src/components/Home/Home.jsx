import styles from "./Home.module.css";
import laptop from "../../assets/laptop.jpg";
import {Link} from "react-router";

export default function Home() {
  return (
    <>
      <main>
        <img src={laptop} alt="" className={styles.heroImg} />
        <section className={styles.action}>
          <p className={styles.actionDesc}>
            Upgrade your digital lifestyle with our premium selection of
            cutting-edge tech. From lightning-fast gadgets to smart home
            essentials, we bring the future directly to your fingertips.
            Experience seamless performance, unmatched reliability, and
            exclusive deals tailored for every tech enthusiast. Shop the latest
            innovations and power up your everyday routine.
          </p>
          <Link to="products" className={styles.actionBtn}>Shop Now</Link>
        </section>

        <section className={styles.subscribe}>
          <div className={styles.subWrapper}>
            <p className={styles.subText}>Subscribe for latest news!</p>
            <div className={styles.inputContainer}>
              <input
                type="email"
                placeholder="Enter your email"
                className={styles.emailInput}
              />
              <button className={styles.subBtn}>Subscribe</button>
            </div>
          </div>
        </section>
      </main>

      <footer>
        &copy; 2026 Hassan Electronics All rights reserved
      </footer>
    </>
  );
}
