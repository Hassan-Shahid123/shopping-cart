const { query, pool } = require("./pool");

function toProductSummary(productRow) {
  return {
    id: productRow.id,
    title: productRow.title,
    price: Number(productRow.price),
    thumbnail: productRow.thumbnail,
    rating:
      productRow.rating === undefined || productRow.rating === null
        ? null
        : Number(productRow.rating),
    ratingCount:
      productRow.rating_count === undefined || productRow.rating_count === null
        ? 0
        : Number(productRow.rating_count),
  };
}

function toProductDetails(productRow, images, tags, reviews) {
  return {
    id: productRow.id,
    title: productRow.title,
    description: productRow.description,
    price: Number(productRow.price),
    thumbnail: productRow.thumbnail,
    category: productRow.category,
    images,
    tags,
    reviews,
  };
}

function buildListConditions(options = {}) {
  const clauses = [];
  const values = [];

  if (options.categorySlug) {
    values.push(options.categorySlug);
    clauses.push(`c.slug = $${values.length}`);
  }

  if (options.search) {
    values.push(`%${options.search}%`);
    clauses.push(`p.title ILIKE $${values.length}`);
  }

  if (options.minPrice !== undefined && options.minPrice !== null) {
    values.push(options.minPrice);
    clauses.push(`p.price >= $${values.length}`);
  }

  if (options.maxPrice !== undefined && options.maxPrice !== null) {
    values.push(options.maxPrice);
    clauses.push(`p.price <= $${values.length}`);
  }

  const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

  return {
    whereClause,
    values,
  };
}

function buildOrderClause(sortBy, order) {
  const orderDirection = order && order.toLowerCase() === "desc" ? "DESC" : "ASC";
  const allowedSortColumns = {
    id: "p.id",
    title: "p.title",
    price: "p.price",
  };

  return `${allowedSortColumns[sortBy] || "p.id"} ${orderDirection}`;
}

function toUser(userRow) {
  if (!userRow) {
    return null;
  }

  return {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    role: userRow.role,
  };
}

async function createUser({ name, email, passwordHash }) {
  const result = await query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role",
    [name, email, passwordHash],
  );

  return toUser(result.rows[0]);
}

async function getUserByEmail(email) {
  const result = await query(
    "SELECT id, name, email, password_hash, role FROM users WHERE email = $1 LIMIT 1",
    [email],
  );

  return result.rows[0] || null;
}

async function getUserById(id) {
  const result = await query(
    "SELECT id, name, email, password_hash, role FROM users WHERE id = $1 LIMIT 1",
    [id],
  );

  return result.rows[0] || null;
}

async function updateUserName(id, name) {
  const result = await query(
    "UPDATE users SET name = $2 WHERE id = $1 RETURNING id, name, email, role",
    [id, name],
  );

  return toUser(result.rows[0]);
}

async function updateUserPassword(id, passwordHash) {
  await query("UPDATE users SET password_hash = $2 WHERE id = $1", [
    id,
    passwordHash,
  ]);
}

async function getCart(userId) {
  const result = await query(
    `SELECT c.quantity, p.id, p.title, p.price, p.thumbnail
     FROM cart_items c
     INNER JOIN products p ON p.id = c.product_id
     WHERE c.user_id = $1
     ORDER BY p.title ASC`,
    [userId],
  );

  return result.rows.map((row) => ({
    quantity: row.quantity,
    product: {
      id: row.id,
      title: row.title,
      price: Number(row.price),
      thumbnail: row.thumbnail,
    },
  }));
}

async function addCartItem(userId, productId, quantity) {
  await query(
    `INSERT INTO cart_items (user_id, product_id, quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, product_id)
     DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
    [userId, productId, quantity],
  );
}

async function updateCartItemQuantity(userId, productId, quantity) {
  await query(
    "UPDATE cart_items SET quantity = $3 WHERE user_id = $1 AND product_id = $2",
    [userId, productId, quantity],
  );
}

async function removeCartItem(userId, productId) {
  await query("DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2", [
    userId,
    productId,
  ]);
}

async function clearCart(userId) {
  await query("DELETE FROM cart_items WHERE user_id = $1", [userId]);
}

async function productExists(productId) {
  const result = await query(
    "SELECT id FROM products WHERE id = $1 LIMIT 1",
    [productId],
  );

  return Boolean(result.rows[0]);
}

async function getWishlist(userId) {
  const result = await query(
    `SELECT p.id, p.title, p.price, p.thumbnail,
            ROUND(AVG(r.rating), 1) AS rating,
            COUNT(r.id)::int AS rating_count
     FROM wishlist_items w
     INNER JOIN products p ON p.id = w.product_id
     LEFT JOIN product_reviews r ON r.product_id = p.id
     WHERE w.user_id = $1
     GROUP BY p.id, p.title, p.price, p.thumbnail
     ORDER BY MAX(w.created_at) DESC`,
    [userId],
  );

  return result.rows.map(toProductSummary);
}

async function addWishlistItem(userId, productId) {
  await query(
    `INSERT INTO wishlist_items (user_id, product_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, product_id) DO NOTHING`,
    [userId, productId],
  );
}

async function removeWishlistItem(userId, productId) {
  await query(
    "DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2",
    [userId, productId],
  );
}

function toOrder(orderRow) {
  if (!orderRow) {
    return null;
  }

  return {
    id: orderRow.id,
    status: orderRow.status,
    total: Number(orderRow.total),
    shippingAddress: orderRow.shipping_address,
    fullName: orderRow.full_name,
    email: orderRow.email,
    phone: orderRow.phone,
    addressLine1: orderRow.address_line1,
    addressLine2: orderRow.address_line2,
    city: orderRow.city,
    state: orderRow.state,
    postalCode: orderRow.postal_code,
    country: orderRow.country,
    paymentMethod: orderRow.payment_method,
    createdAt: orderRow.created_at,
  };
}

const ORDER_COLUMNS = `id, status, total, shipping_address,
  full_name, email, phone,
  address_line1, address_line2, city, state, postal_code, country,
  payment_method, created_at`;

async function getOrderById(orderId, userId) {
  const orderResult = await query(
    `SELECT ${ORDER_COLUMNS} FROM orders WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [orderId, userId],
  );

  const orderRow = orderResult.rows[0];

  if (!orderRow) {
    return null;
  }

  const itemsResult = await query(
    `SELECT oi.quantity, oi.unit_price, p.id, p.title, p.thumbnail
     FROM order_items oi
     INNER JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = $1
     ORDER BY oi.id ASC`,
    [orderId],
  );

  return {
    ...toOrder(orderRow),
    items: itemsResult.rows.map((row) => ({
      quantity: row.quantity,
      unitPrice: Number(row.unit_price),
      product: {
        id: row.id,
        title: row.title,
        thumbnail: row.thumbnail,
      },
    })),
  };
}

async function getOrdersByUser(userId) {
  const result = await query(
    `SELECT o.id, o.status, o.total, o.created_at,
            o.shipping_address, o.full_name, o.email, o.phone,
            o.address_line1, o.address_line2, o.city, o.state,
            o.postal_code, o.country, o.payment_method,
            COUNT(oi.id)::int AS item_count
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [userId],
  );

  return result.rows.map((row) => ({
    ...toOrder(row),
    itemCount: row.item_count,
  }));
}

function buildShippingAddress(details) {
  const street = [details.addressLine1, details.addressLine2]
    .filter(Boolean)
    .join(", ");
  const area = `${details.city}, ${details.state} ${details.postalCode}`.trim();

  return [street, area, details.country].filter(Boolean).join(", ");
}

async function createOrder(userId, details) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const cartResult = await client.query(
      `SELECT c.product_id, c.quantity, p.price
       FROM cart_items c
       INNER JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`,
      [userId],
    );

    if (cartResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const total = cartResult.rows.reduce(
      (sum, row) => sum + Number(row.price) * row.quantity,
      0,
    );

    const shippingAddress = buildShippingAddress(details);

    const orderResult = await client.query(
      `INSERT INTO orders (
         user_id, status, total, shipping_address,
         full_name, email, phone,
         address_line1, address_line2, city, state, postal_code, country,
         payment_method
       )
       VALUES ($1, 'placed', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING ${ORDER_COLUMNS}`,
      [
        userId,
        total,
        shippingAddress,
        details.fullName,
        details.email,
        details.phone,
        details.addressLine1,
        details.addressLine2 || null,
        details.city,
        details.state,
        details.postalCode,
        details.country,
        details.paymentMethod,
      ],
    );

    const orderId = orderResult.rows[0].id;

    for (const item of cartResult.rows) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.product_id, item.quantity, item.price],
      );
    }

    await client.query("COMMIT");

    return getOrderById(orderId, userId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function updateOrderStatus(orderId, userId, status) {
  const result = await query(
    `UPDATE orders SET status = $3 WHERE id = $1 AND user_id = $2
     RETURNING ${ORDER_COLUMNS}`,
    [orderId, userId, status],
  );

  const orderRow = result.rows[0];

  if (!orderRow) {
    return null;
  }

  return getOrderById(orderId, userId);
}

async function getCategories() {
  const result = await query(
    "SELECT id, slug, name FROM categories ORDER BY name ASC",
  );

  return result.rows;
}

async function getCategoryBySlug(slug) {
  const result = await query(
    "SELECT id, slug, name FROM categories WHERE slug = $1 LIMIT 1",
    [slug],
  );

  return result.rows[0] || null;
}

async function getProductImagesByProductId(productId) {
  const result = await query(
    "SELECT url FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC, id ASC",
    [productId],
  );

  return result.rows.map((row) => row.url);
}

async function getProductTagsByProductId(productId) {
  const result = await query(
    "SELECT tag FROM product_tags WHERE product_id = $1 ORDER BY id ASC",
    [productId],
  );

  return result.rows.map((row) => row.tag);
}

async function getProductReviewsByProductId(productId) {
  const result = await query(
    "SELECT reviewer_name AS \"reviewerName\", rating, comment, date FROM product_reviews WHERE product_id = $1 ORDER BY date ASC, id ASC",
    [productId],
  );

  return result.rows.map((row) => ({
    reviewerName: row.reviewerName,
    rating: Number(row.rating),
    comment: row.comment,
    date: row.date,
  }));
}

async function addProductReview(productId, reviewerName, reviewerEmail, rating, comment) {
  const result = await query(
    `INSERT INTO product_reviews (product_id, reviewer_name, reviewer_email, rating, comment, date)
     VALUES ($1, $2, $3, $4, $5, NOW())
     RETURNING reviewer_name AS "reviewerName", rating, comment, date`,
    [productId, reviewerName, reviewerEmail, rating, comment],
  );

  const row = result.rows[0];

  return {
    reviewerName: row.reviewerName,
    rating: Number(row.rating),
    comment: row.comment,
    date: row.date,
  };
}

async function getProducts(options = {}) {
  const paginationLimit = Number.isFinite(Number(options.limit)) ? Number(options.limit) : 8;
  const paginationOffset = Number.isFinite(Number(options.skip)) ? Number(options.skip) : 0;
  const { whereClause, values } = buildListConditions(options);
  const orderClause = buildOrderClause(options.sortBy, options.order);

  const totalResult = await query(
    `SELECT COUNT(*)::int AS total
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereClause}`,
    values,
  );

  const listValues = [...values, paginationLimit, paginationOffset];
  const listResult = await query(
    `SELECT p.id, p.title, p.price, p.thumbnail,
            ROUND(AVG(r.rating), 1) AS rating,
            COUNT(r.id)::int AS rating_count
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     LEFT JOIN product_reviews r ON r.product_id = p.id
     ${whereClause}
     GROUP BY p.id, p.title, p.price, p.thumbnail
     ORDER BY ${orderClause}
     LIMIT $${listValues.length - 1} OFFSET $${listValues.length}`,
    listValues,
  );

  return {
    products: listResult.rows.map(toProductSummary),
    total: totalResult.rows[0] ? totalResult.rows[0].total : 0,
    skip: paginationOffset,
    limit: paginationLimit,
  };
}

async function getProductsByCategory(categorySlug, options = {}) {
  const category = await getCategoryBySlug(categorySlug);

  if (!category) {
    return null;
  }

  return getProducts({
    ...options,
    categorySlug,
  });
}

async function getProductById(productId) {
  const result = await query(
    `SELECT p.id, p.title, p.description, p.price, p.thumbnail, c.slug AS category
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1 LIMIT 1`,
    [productId],
  );

  const productRow = result.rows[0];

  if (!productRow) {
    return null;
  }

  const [images, tags, reviews] = await Promise.all([
    getProductImagesByProductId(productId),
    getProductTagsByProductId(productId),
    getProductReviewsByProductId(productId),
  ]);

  return toProductDetails(productRow, images, tags, reviews);
}

async function getRelatedProducts(productId, limit = 4) {
  const productResult = await query(
    "SELECT category_id FROM products WHERE id = $1 LIMIT 1",
    [productId],
  );

  const product = productResult.rows[0];

  if (!product) {
    return null;
  }

  const result = await query(
    `SELECT p.id, p.title, p.price, p.thumbnail,
            ROUND(AVG(r.rating), 1) AS rating,
            COUNT(r.id)::int AS rating_count
     FROM products p
     LEFT JOIN product_reviews r ON r.product_id = p.id
     WHERE p.id <> $1
       AND (
         p.category_id = $2
         OR EXISTS (
           SELECT 1
           FROM product_tags this_tag
           INNER JOIN product_tags other_tag ON other_tag.tag = this_tag.tag
           WHERE this_tag.product_id = $1 AND other_tag.product_id = p.id
         )
       )
     GROUP BY p.id, p.title, p.price, p.thumbnail, p.category_id
     ORDER BY
       CASE WHEN p.category_id = $2 THEN 0 ELSE 1 END,
       MAX(r.date) DESC NULLS LAST,
       p.id ASC
     LIMIT $3`,
    [productId, product.category_id, limit],
  );

  return result.rows.map(toProductSummary);
}

async function createProduct({ title, description, price, categoryId, thumbnail, images, tags }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productResult = await client.query(
      `INSERT INTO products (title, description, price, thumbnail, category_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [title, description, price, thumbnail, categoryId],
    );

    const productId = productResult.rows[0].id;

    for (let index = 0; index < images.length; index += 1) {
      await client.query(
        "INSERT INTO product_images (product_id, url, sort_order) VALUES ($1, $2, $3)",
        [productId, images[index], index + 1],
      );
    }

    for (const tag of tags) {
      await client.query(
        "INSERT INTO product_tags (product_id, tag) VALUES ($1, $2)",
        [productId, tag],
      );
    }

    await client.query("COMMIT");

    return getProductById(productId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function updateProduct(id, { title, description, price, categoryId, thumbnail, images, tags }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productResult = await client.query(
      `UPDATE products
       SET title = $2, description = $3, price = $4, thumbnail = $5, category_id = $6
       WHERE id = $1
       RETURNING id`,
      [id, title, description, price, thumbnail, categoryId],
    );

    if (!productResult.rows[0]) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query("DELETE FROM product_images WHERE product_id = $1", [id]);
    await client.query("DELETE FROM product_tags WHERE product_id = $1", [id]);

    for (let index = 0; index < images.length; index += 1) {
      await client.query(
        "INSERT INTO product_images (product_id, url, sort_order) VALUES ($1, $2, $3)",
        [id, images[index], index + 1],
      );
    }

    for (const tag of tags) {
      await client.query(
        "INSERT INTO product_tags (product_id, tag) VALUES ($1, $2)",
        [id, tag],
      );
    }

    await client.query("COMMIT");

    return getProductById(id);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function deleteProduct(id) {
  const orderRefs = await query(
    "SELECT COUNT(*)::int AS count FROM order_items WHERE product_id = $1",
    [id],
  );

  if (orderRefs.rows[0].count > 0) {
    return "in_use";
  }

  const result = await query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);

  if (!result.rows[0]) {
    return null;
  }

  return "deleted";
}

module.exports = {
  addCartItem,
  addProductReview,
  addWishlistItem,
  clearCart,
  createOrder,
  createProduct,
  createUser,
  deleteProduct,
  getCart,
  getCategories,
  getCategoryBySlug,
  getOrderById,
  getOrdersByUser,
  getProductById,
  getProductImagesByProductId,
  getProductReviewsByProductId,
  getProductTagsByProductId,
  getProducts,
  getProductsByCategory,
  getRelatedProducts,
  getUserByEmail,
  getUserById,
  getWishlist,
  productExists,
  removeCartItem,
  removeWishlistItem,
  updateCartItemQuantity,
  updateOrderStatus,
  updateProduct,
  updateUserName,
  updateUserPassword,
};