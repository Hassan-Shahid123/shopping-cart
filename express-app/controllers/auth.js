const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const queries = require("../db/queries");
const { BadRequestError, UnauthorizedError } = require("../errors");

const JWT_EXPIRES_IN = "7d";

function validateEmail(email) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new BadRequestError("A valid email is required");
  }

  return email.trim().toLowerCase();
}

function validatePassword(password) {
  if (!password || password.length < 6) {
    throw new BadRequestError("Password must be at least 6 characters");
  }

  return password;
}

function signToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function toAuthUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function register(req, res) {
  const body = req.body || {};
  const name = body.name ? body.name.trim() : "";
  const email = validateEmail(body.email);
  const password = validatePassword(body.password);

  if (!name) {
    throw new BadRequestError("Name is required");
  }

  const existingUser = await queries.getUserByEmail(email);

  if (existingUser) {
    throw new BadRequestError("Email is already registered");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await queries.createUser({ name, email, passwordHash });

  res.status(201).json({ token: signToken(user), user });
}

async function login(req, res) {
  const body = req.body || {};
  const email = body.email ? body.email.trim().toLowerCase() : "";
  const password = body.password || "";

  const user = await queries.getUserByEmail(email);

  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    throw new UnauthorizedError("Invalid email or password");
  }

  res.json({ token: signToken(user), user: toAuthUser(user) });
}

async function getMe(req, res) {
  res.json({ user: toAuthUser(req.user) });
}

async function updateMe(req, res) {
  const body = req.body || {};
  const name = body.name ? body.name.trim() : "";

  if (!name) {
    throw new BadRequestError("Name is required");
  }

  const user = await queries.updateUserName(req.user.id, name);

  res.json({ user: toAuthUser(user) });
}

async function changePassword(req, res) {
  const body = req.body || {};
  const currentPassword = body.currentPassword || "";
  const newPassword = validatePassword(body.newPassword);

  const passwordMatches = await bcrypt.compare(
    currentPassword,
    req.user.password_hash,
  );

  if (!passwordMatches) {
    throw new UnauthorizedError("Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await queries.updateUserPassword(req.user.id, passwordHash);

  res.json({ message: "Password updated" });
}

module.exports = {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
};
