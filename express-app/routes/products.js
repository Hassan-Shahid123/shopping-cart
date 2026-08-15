const express = require("express");

const {
  createProduct,
  createProductReview,
  deleteProduct,
  getProductById,
  getProducts,
  getProductsByCategory,
  getRelatedProducts,
  updateProduct,
} = require("../controllers/products");
const { asyncHandler } = require("../errors");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", asyncHandler(getProducts));
router.get("/category/:slug", asyncHandler(getProductsByCategory));
router.get("/:id", asyncHandler(getProductById));
router.get("/:id/related", asyncHandler(getRelatedProducts));
router.post("/", requireAuth, requireRole("admin"), asyncHandler(createProduct));
router.put("/:id", requireAuth, requireRole("admin"), asyncHandler(updateProduct));
router.delete("/:id", requireAuth, requireRole("admin"), asyncHandler(deleteProduct));
router.post("/:id/reviews", requireAuth, asyncHandler(createProductReview));

module.exports = router;
