import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Navbar from "../Navbar/Navbar";
import styles from "./ProductForm.module.css";
import api from "../../api";

const URL_REGEX = /^https?:\/\/\S+$/i;

function isValidUrl(value) {
  return URL_REGEX.test(value.trim());
}

function validateForm(values, categories) {
  const errors = {};

  if (values.title.trim().length < 2) {
    errors.title = "Title must be at least 2 characters";
  }

  if (values.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters";
  }

  const priceNum = Number(values.price);

  if (!Number.isFinite(priceNum) || values.price.trim() === "") {
    errors.price = "Enter a valid price";
  } else if (priceNum <= 0) {
    errors.price = "Price must be greater than 0";
  }

  if (!categories.some((cat) => cat.slug === values.category)) {
    errors.category = "Please select a category";
  }

  if (!values.thumbnail.trim() || !isValidUrl(values.thumbnail)) {
    errors.thumbnail = "Enter a valid http(s) URL";
  }

  const images = values.imagesText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const invalidImage = images.find((url) => !isValidUrl(url));

  if (invalidImage) {
    errors.imagesText = `Invalid image URL: ${invalidImage}`;
  }

  const tags = values.tagsText
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const invalidTag = tags.find((tag) => tag.length > 30);

  if (invalidTag) {
    errors.tagsText = "Tags must be 30 characters or fewer";
  }

  return errors;
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [imagesText, setImagesText] = useState("");
  const [tagsText, setTagsText] = useState("");

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let cancelled = false;

    fetch("/api/categories")
      .then((res) => {
        if (res.status >= 400) throw new Error("An error occured.");

        return res.json();
      })
      .then((res) => {
        if (!cancelled) {
          setCategories(res);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    let cancelled = false;

    fetch(`/api/products/${id}`)
      .then((res) => {
        if (res.status >= 400) throw new Error("An error occured.");

        return res.json();
      })
      .then((product) => {
        if (cancelled) {
          return;
        }

        setTitle(product.title);
        setDescription(product.description);
        setPrice(String(product.price));
        setCategory(product.category);
        setThumbnail(product.thumbnail);
        setImagesText((product.images || []).join("\n"));
        setTagsText((product.tags || []).join(", "));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditing]);

  function parseImages() {
    return imagesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }

  function parseTags() {
    return tagsText
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const fieldErrors = validateForm(
      { title, description, price, category, thumbnail, imagesText, tagsText },
      categories,
    );

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const payload = {
      title,
      description,
      price: Number(price),
      category,
      thumbnail,
      images: parseImages(),
      tags: parseTags(),
    };

    try {
      if (isEditing) {
        await api(`/api/products/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await api("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      navigate("/admin/products");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <>
        <Navbar highlight="admin" />
        <main className={styles.wrapper}>
          <div className={styles.loadingSpinner}></div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar highlight="admin" />
      <main className={styles.wrapper}>
        <form className={styles.card} onSubmit={handleSubmit}>
          <h2 className={styles.title}>
            {isEditing ? "Edit Product" : "Add Product"}
          </h2>
          {error && <p className={styles.error}>{error}</p>}

          <label className={styles.label}>
            Title
            <input
              type="text"
              className={`${styles.input} ${errors.title ? styles.inputError : ""}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            {errors.title && (
              <span className={styles.fieldError}>{errors.title}</span>
            )}
          </label>

          <label className={styles.label}>
            Description
            <textarea
              className={`${styles.textarea} ${errors.description ? styles.inputError : ""}`}
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            {errors.description && (
              <span className={styles.fieldError}>{errors.description}</span>
            )}
          </label>

          <div className={styles.row}>
            <label className={styles.label}>
              Price
              <input
                type="number"
                min="0.01"
                step="0.01"
                className={`${styles.input} ${errors.price ? styles.inputError : ""}`}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
              {errors.price && (
                <span className={styles.fieldError}>{errors.price}</span>
              )}
            </label>

            <label className={styles.label}>
              Category
              <select
                className={`${styles.input} ${errors.category ? styles.inputError : ""}`}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select category
                </option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className={styles.fieldError}>{errors.category}</span>
              )}
            </label>
          </div>

          <label className={styles.label}>
            Thumbnail URL
            <input
              type="url"
              className={`${styles.input} ${errors.thumbnail ? styles.inputError : ""}`}
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              required
              placeholder="https://..."
            />
            {errors.thumbnail && (
              <span className={styles.fieldError}>{errors.thumbnail}</span>
            )}
          </label>

          <label className={styles.label}>
            Images (one URL per line)
            <textarea
              className={`${styles.textarea} ${errors.imagesText ? styles.inputError : ""}`}
              rows="3"
              value={imagesText}
              onChange={(e) => setImagesText(e.target.value)}
              placeholder={"https://...\nhttps://..."}
            />
            {errors.imagesText && (
              <span className={styles.fieldError}>{errors.imagesText}</span>
            )}
          </label>

          <label className={styles.label}>
            Tags (comma separated)
            <input
              type="text"
              className={`${styles.input} ${errors.tagsText ? styles.inputError : ""}`}
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Smartphone, Budget"
            />
            {errors.tagsText && (
              <span className={styles.fieldError}>{errors.tagsText}</span>
            )}
          </label>

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.saveBtn}
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Product"}
            </button>
            <Link className={styles.cancelBtn} to="/admin/products">
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </>
  );
}
