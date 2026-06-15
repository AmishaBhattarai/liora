const express = require("express");
const router = express.Router();
const db = require("../utils/db");

// GET /api/categories
router.get("/", async (req, res) => {
  const [categories, products] = await Promise.all([
    db.getCategories(),
    db.getProducts(),
  ]);

  const withCounts = categories.map((c) => ({
    ...c,
    count: products.filter((p) => p.category === c.slug).length,
  }));

  res.json(withCounts);
});

module.exports = router;
