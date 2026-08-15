const express = require("express");

const { getWishlist, addItem, removeItem } = require("../controllers/wishlist");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../errors");

const router = express.Router();

router.get("/", requireAuth, asyncHandler(getWishlist));
router.post("/", requireAuth, asyncHandler(addItem));
router.delete("/:productId", requireAuth, asyncHandler(removeItem));

module.exports = router;
