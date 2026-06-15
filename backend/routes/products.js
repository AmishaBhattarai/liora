const express = require("express");
const router = express.Router();
const db = require("../utils/db");
const { requireAdmin } = require("../middleware/auth");

// GET /api/products?category=bras&search=lace&sort=price-asc&badge=Bestseller
router.get("/", (req, res) => {
  let products = db.getProducts();
  const { category, search, sort, badge, minPrice, maxPrice } = req.query;

  if (category) {
    products = products.filter((p) => p.category === category);
  }

  if (badge) {
    products = products.filter((p) => p.badge === badge);
  }

  if (search) {
    const q = search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.shortDescription || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    );
  }

  if (minPrice) {
    products = products.filter((p) => p.price >= Number(minPrice));
  }
  if (maxPrice) {
    products = products.filter((p) => p.price <= Number(maxPrice));
  }

  if (sort === "price-asc") {
    products = [...products].sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    products = [...products].sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    products = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sort === "newest") {
    products = [...products].sort((a, b) => b.id - a.id);
  }

  res.json(products);
});

// GET /api/products/:id
router.get("/:id", (req, res) => {
  const products = db.getProducts();
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// ---- Admin-only management ----

// POST /api/products  (create)
router.post("/", requireAdmin, (req, res) => {
  const products = db.getProducts();
  const body = req.body || {};

  if (!body.name || !body.category || body.price == null) {
    return res.status(400).json({ error: "name, category and price are required" });
  }

  const newProduct = {
    id: products.reduce((max, p) => Math.max(max, p.id || 0), 0) + 1,
    name: body.name,
    category: body.category,
    price: Number(body.price),
    originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
    shortDescription: body.shortDescription || "",
    description: body.description || "",
    sizes: Array.isArray(body.sizes) ? body.sizes : [],
    colors: Array.isArray(body.colors) ? body.colors : [],
    images: Array.isArray(body.images) && body.images.length ? body.images : ["placeholder.svg"],
    stock: body.stock != null ? Number(body.stock) : 0,
    badge: body.badge || null,
    rating: body.rating != null ? Number(body.rating) : 0,
    reviews: body.reviews != null ? Number(body.reviews) : 0,
  };

  products.push(newProduct);
  db.saveProducts(products);
  res.status(201).json(newProduct);
});

// PUT /api/products/:id (update)
router.put("/:id", requireAdmin, (req, res) => {
  const products = db.getProducts();
  const idx = products.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  const body = req.body || {};
  const existing = products[idx];

  const updated = {
    ...existing,
    ...body,
    id: existing.id,
    price: body.price != null ? Number(body.price) : existing.price,
    originalPrice:
      body.originalPrice !== undefined
        ? body.originalPrice === null || body.originalPrice === ""
          ? null
          : Number(body.originalPrice)
        : existing.originalPrice,
    stock: body.stock != null ? Number(body.stock) : existing.stock,
    sizes: Array.isArray(body.sizes) ? body.sizes : existing.sizes,
    colors: Array.isArray(body.colors) ? body.colors : existing.colors,
    images: Array.isArray(body.images) && body.images.length ? body.images : existing.images,
  };

  products[idx] = updated;
  db.saveProducts(products);
  res.json(updated);
});

// DELETE /api/products/:id
router.delete("/:id", requireAdmin, (req, res) => {
  const products = db.getProducts();
  const idx = products.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  const [removed] = products.splice(idx, 1);
  db.saveProducts(products);
  res.json({ success: true, removed });
});

module.exports = router;
