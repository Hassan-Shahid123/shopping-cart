const express = require("express");

const {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
} = require("../controllers/cart");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../errors");

const router = express.Router();

router.get("/", requireAuth, asyncHandler(getCart));
router.post("/", requireAuth, asyncHandler(addItem));
router.put("/:productId", requireAuth, asyncHandler(updateItemQuantity));
router.delete("/:productId", requireAuth, asyncHandler(removeItem));
router.delete("/", requireAuth, asyncHandler(clearCart));

module.exports = router;
