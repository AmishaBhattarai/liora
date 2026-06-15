const express = require("express");
const router = express.Router();
const db = require("../utils/db");

// GET /api/categories
router.get("/", (req, res) => {
  const categories = db.getCategories();
  const products = db.getProducts();

  const withCounts = categories.map((c) => ({
    ...c,
    count: products.filter((p) => p.category === c.slug).length,
  }));

  res.json(withCounts);
});

module.exports = router;
