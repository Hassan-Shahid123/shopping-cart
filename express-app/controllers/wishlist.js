const queries = require("../db/queries");
const { BadRequestError, NotFoundError } = require("../errors");

function toPositiveInt(value, label) {
  const num = Number(value);

  if (!Number.isInteger(num) || num < 1) {
    throw new BadRequestError(`${label} must be a positive integer`);
  }

  return num;
}

async function getWishlist(req, res) {
  const products = await queries.getWishlist(req.user.id);

  res.json({ products });
}

async function addItem(req, res) {
  const body = req.body || {};
  const productId = toPositiveInt(body.productId, "productId");

  if (!(await queries.productExists(productId))) {
    throw new NotFoundError(`Product ${productId} not found`);
  }

  await queries.addWishlistItem(req.user.id, productId);

  res.status(201).json({ message: "Added to wishlist" });
}

async function removeItem(req, res) {
  const productId = toPositiveInt(req.params.productId, "productId");

  await queries.removeWishlistItem(req.user.id, productId);

  res.json({ message: "Removed from wishlist" });
}

module.exports = {
  getWishlist,
  addItem,
  removeItem,
};
