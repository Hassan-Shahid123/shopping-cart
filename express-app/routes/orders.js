const express = require("express");

const {
  createOrder,
  getOrders,
  getOrderById,
  payOrder,
} = require("../controllers/orders");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../errors");

const router = express.Router();

router.get("/", requireAuth, asyncHandler(getOrders));
router.post("/", requireAuth, asyncHandler(createOrder));
router.get("/:id", requireAuth, asyncHandler(getOrderById));
router.post("/:id/pay", requireAuth, asyncHandler(payOrder));

module.exports = router;
