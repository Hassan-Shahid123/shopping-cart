const express = require("express");

const { register, login, getMe, updateMe, changePassword } = require("../controllers/auth");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../errors");

const router = express.Router();

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.get("/me", requireAuth, asyncHandler(getMe));
router.patch("/me", requireAuth, asyncHandler(updateMe));
router.post("/change-password", requireAuth, asyncHandler(changePassword));

module.exports = router;
