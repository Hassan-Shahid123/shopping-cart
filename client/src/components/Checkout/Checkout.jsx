import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router";
import Navbar from "../Navbar/Navbar";
import { CartContext } from "../CartContext";
import { AuthContext } from "../AuthContext";
import api from "../../api";
import styles from "./Checkout.module.css";

const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Germany",
  "France",
  "Spain",
  "Italy",
  "Netherlands",
  "Sweden",
  "Norway",
  "Denmark",
  "Ireland",
  "Belgium",
  "Switzerland",
  "Japan",
  "South Korea",
  "China",
  "Pakistan",
  "Singapore",
  "United Arab Emirates",
  "Mexico",
  "Brazil",
  "Argentina",
  "New Zealand",
  "South Africa",
  "Other",
];

const PAYMENT_METHODS = [
  { value: "credit_card", label: "Credit / Debit Card" },
  { value: "paypal", label: "PayPal" },
  { value: "cod", label: "Cash on Delivery" },
];

const PHONE_REGEX = /^\+?[0-9][0-9\s()-]{5,19}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LETTERS_ONLY_REGEX = /^[A-Za-z][A-Za-z\s'-]*$/;
const POSTAL_CODE_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s-]{1,14}$/;

function validateForm(form) {
  const errors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = "Full name must be at least 2 characters";
  } else if (!LETTERS_ONLY_REGEX.test(form.fullName.trim())) {
    errors.fullName = "Full name may only contain letters";
  }

  if (!EMAIL_REGEX.test(form.email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (!PHONE_REGEX.test(form.phone.trim())) {
    errors.phone = "Enter a valid phone number (e.g. +1 555 123 4567)";
  }

  if (form.addressLine1.trim().length < 3) {
    errors.addressLine1 = "Street address must be at least 3 characters";
  }

  if (form.city.trim().length < 2) {
    errors.city = "City must be at least 2 characters";
  } else if (!LETTERS_ONLY_REGEX.test(form.city.trim())) {
    errors.city = "City may only contain letters";
  }

  if (form.state.trim().length < 2) {
    errors.state = "State / Province must be at least 2 characters";
  } else if (!LETTERS_ONLY_REGEX.test(form.state.trim())) {
    errors.state = "State / Province may only contain letters";
  }

  if (!POSTAL_CODE_REGEX.test(form.postalCode.trim())) {
    errors.postalCode = "Enter a valid postal code";
  }

  if (!form.country) {
    errors.country = "Please select a country";
  }

  return errors;
}

export default function Checkout() {
  const { cart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    paymentMethod: "credit_card",
  });

  const total = cart
    .reduce((sum, item) => sum + item.quantity * item.product.price, 0)
    .toFixed(2);

  function handleFieldChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const fieldErrors = validateForm(form);

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const data = await api("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      navigate(`/orders/${data.order.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <>
        <Navbar highlight="cart" />
        <main className={styles.empty}>
          <div className={styles.emptyCard}>
            <h2>Your cart is empty</h2>
            <Link to="/products" className={styles.shopBtn}>
              Shop Now
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar highlight="cart" />
      <main className={styles.container}>
        <section className={styles.card}>
          <h2 className={styles.title}>Checkout</h2>
          {error && <p className={styles.error}>{error}</p>}
          <form className={styles.form} onSubmit={handleSubmit}>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Contact Information</h3>
              <label className={styles.label}>
                Full Name
                <input
                  className={`${styles.input} ${errors.fullName ? styles.inputError : ""}`}
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleFieldChange}
                  autoComplete="name"
                  minLength="2"
                  required
                />
                {errors.fullName && (
                  <span className={styles.fieldError}>{errors.fullName}</span>
                )}
              </label>
              <div className={styles.fieldRow}>
                <label className={styles.label}>
                  Email
                  <input
                    className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleFieldChange}
                    autoComplete="email"
                    required
                  />
                  {errors.email && (
                    <span className={styles.fieldError}>{errors.email}</span>
                  )}
                </label>
                <label className={styles.label}>
                  Phone
                  <input
                    className={`${styles.input} ${errors.phone ? styles.inputError : ""}`}
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleFieldChange}
                    autoComplete="tel"
                    minLength="6"
                    required
                  />
                  {errors.phone && (
                    <span className={styles.fieldError}>{errors.phone}</span>
                  )}
                </label>
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Shipping Address</h3>
              <label className={styles.label}>
                Street Address
                <input
                  className={`${styles.input} ${errors.addressLine1 ? styles.inputError : ""}`}
                  type="text"
                  name="addressLine1"
                  value={form.addressLine1}
                  onChange={handleFieldChange}
                  autoComplete="address-line1"
                  minLength="3"
                  required
                />
                {errors.addressLine1 && (
                  <span className={styles.fieldError}>{errors.addressLine1}</span>
                )}
              </label>
              <label className={styles.label}>
                Apartment, Suite, etc. (optional)
                <input
                  className={styles.input}
                  type="text"
                  name="addressLine2"
                  value={form.addressLine2}
                  onChange={handleFieldChange}
                  autoComplete="address-line2"
                />
              </label>
              <div className={styles.fieldRow}>
                <label className={styles.label}>
                  City
                  <input
                    className={`${styles.input} ${errors.city ? styles.inputError : ""}`}
                    type="text"
                    name="city"
                    value={form.city}
                    onChange={handleFieldChange}
                    autoComplete="address-level2"
                    minLength="2"
                    required
                  />
                  {errors.city && (
                    <span className={styles.fieldError}>{errors.city}</span>
                  )}
                </label>
                <label className={styles.label}>
                  State / Province
                  <input
                    className={`${styles.input} ${errors.state ? styles.inputError : ""}`}
                    type="text"
                    name="state"
                    value={form.state}
                    onChange={handleFieldChange}
                    autoComplete="address-level1"
                    minLength="2"
                    required
                  />
                  {errors.state && (
                    <span className={styles.fieldError}>{errors.state}</span>
                  )}
                </label>
              </div>
              <div className={styles.fieldRow}>
                <label className={styles.label}>
                  Postal Code
                  <input
                    className={`${styles.input} ${errors.postalCode ? styles.inputError : ""}`}
                    type="text"
                    name="postalCode"
                    value={form.postalCode}
                    onChange={handleFieldChange}
                    autoComplete="postal-code"
                    minLength="2"
                    required
                  />
                  {errors.postalCode && (
                    <span className={styles.fieldError}>{errors.postalCode}</span>
                  )}
                </label>
                <label className={styles.label}>
                  Country
                  <select
                    className={`${styles.input} ${errors.country ? styles.inputError : ""}`}
                    name="country"
                    value={form.country}
                    onChange={handleFieldChange}
                    autoComplete="country-name"
                    required
                  >
                    <option value="" disabled>
                      Select a country
                    </option>
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  {errors.country && (
                    <span className={styles.fieldError}>{errors.country}</span>
                  )}
                </label>
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Payment Method</h3>
              <label className={styles.label}>
                How would you like to pay?
                <select
                  className={styles.input}
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={handleFieldChange}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            <button
              type="submit"
              className={styles.button}
              disabled={submitting}
            >
              {submitting ? "Placing order..." : "Place Order"}
            </button>
          </form>
        </section>

        <section className={styles.summary}>
          <h3 className={styles.summaryTitle}>Order Summary</h3>
          <ul className={styles.items}>
            {cart.map((item) => (
              <li key={item.product.id} className={styles.itemRow}>
                <span>
                  {item.product.title} x {item.quantity}
                </span>
                <span>${(item.quantity * item.product.price).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className={styles.totalRow}>
            <span>Total</span>
            <span>${total}</span>
          </div>
        </section>
      </main>
    </>
  );
}
