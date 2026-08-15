const queries = require("../db/queries");
const { BadRequestError, NotFoundError } = require("../errors");

function toPositiveInt(value, label) {
  const num = Number(value);

  if (!Number.isInteger(num) || num < 1) {
    throw new BadRequestError(`${label} must be a positive integer`);
  }

  return num;
}

async function getCart(req, res) {
  const items = await queries.getCart(req.user.id);

  res.json({ items });
}

async function addItem(req, res) {
  const body = req.body || {};
  const productId = toPositiveInt(body.productId, "productId");
  const quantity = toPositiveInt(body.quantity, "quantity");

  if (!(await queries.productExists(productId))) {
    throw new NotFoundError(`Product ${productId} not found`);
  }

  await queries.addCartItem(req.user.id, productId, quantity);

  const items = await queries.getCart(req.user.id);

  res.status(201).json({ items });
}

async function updateItemQuantity(req, res) {
  const body = req.body || {};
  const productId = toPositiveInt(req.params.productId, "productId");
  const quantity = toPositiveInt(body.quantity, "quantity");

  await queries.updateCartItemQuantity(req.user.id, productId, quantity);

  const items = await queries.getCart(req.user.id);

  res.json({ items });
}

async function removeItem(req, res) {
  const productId = toPositiveInt(req.params.productId, "productId");

  await queries.removeCartItem(req.user.id, productId);

  const items = await queries.getCart(req.user.id);

  res.json({ items });
}

async function clearCart(req, res) {
  await queries.clearCart(req.user.id);

  res.json({ items: [] });
}

module.exports = {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
};
