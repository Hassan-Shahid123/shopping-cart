const queries = require("../db/queries");
const {
  BadRequestError,
  ConflictError,
  NotFoundError,
} = require("../errors");

const ALLOWED_SORT_BY = ["id", "title", "price"];
const ALLOWED_ORDER = ["asc", "desc"];

function toOptionalNumber(value, label) {
  if (value === undefined || value === "") {
    return undefined;
  }

  const num = Number(value);

  if (!Number.isFinite(num)) {
    throw new BadRequestError(`${label} must be a valid number`);
  }

  return num;
}

function toOptionalNonNegativeInteger(value, label) {
  if (value === undefined || value === "") {
    return undefined;
  }

  const num = Number(value);

  if (!Number.isInteger(num) || num < 0) {
    throw new BadRequestError(`${label} must be a non-negative integer`);
  }

  return num;
}

function parseListOptions(query) {
  const sortBy = query.sortBy || undefined;
  const order = query.order ? query.order.toLowerCase() : undefined;

  if (sortBy && !ALLOWED_SORT_BY.includes(sortBy)) {
    throw new BadRequestError(`sortBy must be one of: ${ALLOWED_SORT_BY.join(", ")}`);
  }

  if (order && !ALLOWED_ORDER.includes(order)) {
    throw new BadRequestError(`order must be one of: ${ALLOWED_ORDER.join(", ")}`);
  }

  return {
    categorySlug: query.category || undefined,
    search: query.search || undefined,
    minPrice: toOptionalNumber(query.minPrice, "minPrice"),
    maxPrice: toOptionalNumber(query.maxPrice, "maxPrice"),
    sortBy,
    order,
    limit: toOptionalNonNegativeInteger(query.limit, "limit"),
    skip: toOptionalNonNegativeInteger(query.skip, "skip"),
  };
}

async function getProducts(req, res) {
  const result = await queries.getProducts(parseListOptions(req.query));

  res.json(result);
}

async function getProductsByCategory(req, res) {
  const { slug } = req.params;
  const result = await queries.getProductsByCategory(slug, parseListOptions(req.query));

  if (!result) {
    throw new NotFoundError(`Category "${slug}" not found`);
  }

  res.json(result);
}

async function getProductById(req, res) {
  const productId = toOptionalNonNegativeInteger(req.params.id, "Product id");

  if (productId < 1) {
    throw new BadRequestError("Product id must be a positive integer");
  }

  const product = await queries.getProductById(productId);

  if (!product) {
    throw new NotFoundError(`Product ${productId} not found`);
  }

  res.json(product);
}

async function getRelatedProducts(req, res) {
  const productId = toOptionalNonNegativeInteger(req.params.id, "Product id");

  if (productId < 1) {
    throw new BadRequestError("Product id must be a positive integer");
  }

  const products = await queries.getRelatedProducts(productId);

  if (!products) {
    throw new NotFoundError(`Product ${productId} not found`);
  }

  res.json({ products });
}

function toRating(value) {
  const num = Number(value);

  if (!Number.isInteger(num) || num < 1 || num > 5) {
    throw new BadRequestError("rating must be an integer between 1 and 5");
  }

  return num;
}

function toTrimmed(value) {
  return typeof value === "string" ? value.trim() : "";
}

const URL_REGEX = /^https?:\/\/\S+$/i;

function toValidatedUrl(value, label) {
  const trimmed = toTrimmed(value);

  if (!trimmed || !URL_REGEX.test(trimmed)) {
    throw new BadRequestError(`${label} must be a valid http(s) URL`);
  }

  return trimmed;
}

function toStringArray(value) {
  if (value === undefined || value === null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new BadRequestError("must be an array of strings");
  }

  const seen = new Set();
  const result = [];

  for (const item of value) {
    const trimmed = toTrimmed(item);

    if (!trimmed || seen.has(trimmed)) {
      continue;
    }

    seen.add(trimmed);
    result.push(trimmed);
  }

  return result;
}

function toProductInput(body = {}) {
  const title = toTrimmed(body.title);

  if (!title) {
    throw new BadRequestError("Title is required");
  }

  if (title.length < 2) {
    throw new BadRequestError("Title must be at least 2 characters");
  }

  const description = toTrimmed(body.description);

  if (!description) {
    throw new BadRequestError("Description is required");
  }

  if (description.length < 10) {
    throw new BadRequestError("Description must be at least 10 characters");
  }

  const price = Number(body.price);

  if (!Number.isFinite(price) || price <= 0) {
    throw new BadRequestError("Price must be a positive number");
  }

  const thumbnail = toValidatedUrl(body.thumbnail, "Thumbnail");

  const category = toTrimmed(body.category);

  if (!category) {
    throw new BadRequestError("Category is required");
  }

  let images = toStringArray(body.images);

  for (const url of images) {
    toValidatedUrl(url, "Image");
  }

  if (images.length === 0) {
    images = [thumbnail];
  }

  const tags = toStringArray(body.tags);

  const invalidTag = tags.find((tag) => tag.length > 30);

  if (invalidTag) {
    throw new BadRequestError("Tags must be 30 characters or fewer");
  }

  return {
    title,
    description,
    price,
    thumbnail,
    category,
    images,
    tags,
  };
}

async function createProduct(req, res) {
  const input = toProductInput(req.body);
  const category = await queries.getCategoryBySlug(input.category);

  if (!category) {
    throw new BadRequestError(`Category "${input.category}" not found`);
  }

  const product = await queries.createProduct({
    title: input.title,
    description: input.description,
    price: input.price,
    categoryId: category.id,
    thumbnail: input.thumbnail,
    images: input.images,
    tags: input.tags,
  });

  res.status(201).json(product);
}

async function updateProduct(req, res) {
  const productId = toOptionalNonNegativeInteger(req.params.id, "Product id");

  if (productId < 1) {
    throw new BadRequestError("Product id must be a positive integer");
  }

  const input = toProductInput(req.body);
  const category = await queries.getCategoryBySlug(input.category);

  if (!category) {
    throw new BadRequestError(`Category "${input.category}" not found`);
  }

  const product = await queries.updateProduct(productId, {
    title: input.title,
    description: input.description,
    price: input.price,
    categoryId: category.id,
    thumbnail: input.thumbnail,
    images: input.images,
    tags: input.tags,
  });

  if (!product) {
    throw new NotFoundError(`Product ${productId} not found`);
  }

  res.json(product);
}

async function deleteProduct(req, res) {
  const productId = toOptionalNonNegativeInteger(req.params.id, "Product id");

  if (productId < 1) {
    throw new BadRequestError("Product id must be a positive integer");
  }

  const result = await queries.deleteProduct(productId);

  if (result === null) {
    throw new NotFoundError(`Product ${productId} not found`);
  }

  if (result === "in_use") {
    throw new ConflictError(
      "This product is part of one or more orders and cannot be deleted",
    );
  }

  res.status(204).send();
}

async function createProductReview(req, res) {
  const productId = toOptionalNonNegativeInteger(req.params.id, "Product id");

  if (productId < 1) {
    throw new BadRequestError("Product id must be a positive integer");
  }

  const body = req.body || {};
  const rating = toRating(body.rating);
  const comment = body.comment ? body.comment.trim() : "";

  if (!comment) {
    throw new BadRequestError("Comment is required");
  }

  const product = await queries.getProductById(productId);

  if (!product) {
    throw new NotFoundError(`Product ${productId} not found`);
  }

  const review = await queries.addProductReview(
    productId,
    req.user.name,
    req.user.email,
    rating,
    comment,
  );

  res.status(201).json(review);
}

module.exports = {
  getProducts,
  getProductsByCategory,
  getProductById,
  getRelatedProducts,
  createProductReview,
  createProduct,
  updateProduct,
  deleteProduct,
};
