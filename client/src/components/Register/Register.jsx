import { useState, useContext } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import Navbar from "../Navbar/Navbar";
import { AuthContext } from "../AuthContext";
import styles from "./Register.module.css";

export default function Register() {
  const { register, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || "/products";

  if (isAuthenticated) {
    return <Navigate to="/products" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await register(name, email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar highlight="register" />
      <main className={styles.wrapper}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h2 className={styles.title}>Register</h2>
          {error && <p className={styles.error}>{error}</p>}
          <label className={styles.label}>
            Name
            <input
              type="text"
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className={styles.label}>
            Email
            <input
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className={styles.label}>
            Password
            <input
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength="6"
              required
            />
          </label>
          <button
            type="submit"
            className={styles.button}
            disabled={submitting}
          >
            {submitting ? "Creating account..." : "Register"}
          </button>
          <p className={styles.switch}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </main>
    </>
  );
}
