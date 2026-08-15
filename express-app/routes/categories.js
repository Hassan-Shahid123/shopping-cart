const express = require("express");

const { getCategories } = require("../controllers/categories");
const { asyncHandler } = require("../errors");

const router = express.Router();

router.get("/", asyncHandler(getCategories));

module.exports = router;
