const queries = require("../db/queries");
const { BadRequestError, NotFoundError } = require("../errors");

function toPositiveInt(value, label) {
  const num = Number(value);

  if (!Number.isInteger(num) || num < 1) {
    throw new BadRequestError(`${label} must be a positive integer`);
  }

  return num;
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

const ALLOWED_PAYMENT_METHODS = ["credit_card", "paypal", "cod"];

const PHONE_REGEX = /^\+?[0-9][0-9\s()-]{5,19}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LETTERS_ONLY_REGEX = /^[A-Za-z][A-Za-z\s'-]*$/;
const POSTAL_CODE_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s-]{1,14}$/;

function isLettersOnly(value, label) {
  if (!LETTERS_ONLY_REGEX.test(value)) {
    throw new BadRequestError(`${label} may only contain letters`);
  }
}

async function createOrder(req, res) {
  const body = req.body || {};

  const fullName = clean(body.fullName);
  const email = clean(body.email);
  const phone = clean(body.phone);
  const addressLine1 = clean(body.addressLine1);
  const addressLine2 = clean(body.addressLine2);
  const city = clean(body.city);
  const state = clean(body.state);
  const postalCode = clean(body.postalCode);
  const country = clean(body.country);
  const paymentMethod = clean(body.paymentMethod);

  if (fullName.length < 2) {
    throw new BadRequestError("Full name is required");
  }

  isLettersOnly(fullName, "Full name");

  if (!EMAIL_REGEX.test(email)) {
    throw new BadRequestError("A valid email is required");
  }

  if (!PHONE_REGEX.test(phone)) {
    throw new BadRequestError(
      "Enter a valid phone number (e.g. +1 555 123 4567)",
    );
  }

  if (addressLine1.length < 3) {
    throw new BadRequestError("Street address is required");
  }

  if (city.length < 2) {
    throw new BadRequestError("City is required");
  }

  isLettersOnly(city, "City");

  if (state.length < 2) {
    throw new BadRequestError("State / Province is required");
  }

  isLettersOnly(state, "State / Province");

  if (!POSTAL_CODE_REGEX.test(postalCode)) {
    throw new BadRequestError("Postal code is required");
  }

  if (!country) {
    throw new BadRequestError("Country is required");
  }

  if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new BadRequestError("A valid payment method is required");
  }

  const order = await queries.createOrder(req.user.id, {
    fullName,
    email,
    phone,
    addressLine1,
    addressLine2,
    city,
    state,
    postalCode,
    country,
    paymentMethod,
  });

  if (!order) {
    throw new BadRequestError("Your cart is empty");
  }

  res.status(201).json({ order });
}

async function getOrders(req, res) {
  const orders = await queries.getOrdersByUser(req.user.id);

  res.json({ orders });
}

async function getOrderById(req, res) {
  const orderId = toPositiveInt(req.params.id, "Order id");
  const order = await queries.getOrderById(orderId, req.user.id);

  if (!order) {
    throw new NotFoundError(`Order ${orderId} not found`);
  }

  res.json({ order });
}

async function payOrder(req, res) {
  const orderId = toPositiveInt(req.params.id, "Order id");
  const order = await queries.updateOrderStatus(orderId, req.user.id, "paid");

  if (!order) {
    throw new NotFoundError(`Order ${orderId} not found`);
  }

  await queries.clearCart(req.user.id);

  res.json({ order });
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  payOrder,
};
