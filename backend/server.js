require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const productsRouter = require("./routes/products");
const categoriesRouter = require("./routes/categories");
const ordersRouter = require("./routes/orders");
const adminRouter = require("./routes/admin");
const settingsRouter = require("./routes/settings");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// ---- API routes ----
app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/admin", adminRouter);
app.use("/api/settings", settingsRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", store: "Liora", time: new Date().toISOString() });
});

// ---- Serve the frontend (static site) ----
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");
app.use(express.static(FRONTEND_DIR));

// ---- Clean URL routing (no .html in browser) ----
const PAGE_MAP = {
  "/shop": "shop.html",
  "/product": "product.html",
  "/cart": "cart.html",
  "/checkout": "checkout.html",
  "/order-success": "order-success.html",
  "/about": "about.html",
  "/contact": "contact.html",
  "/admin": "admin/login.html",
  "/admin/login": "admin/login.html",
  "/admin/dashboard": "admin/dashboard.html",
};

app.get(/^\/(?!api).*/, (req, res, next) => {
  if (path.extname(req.path)) return next(); // let static middleware handle css/js/images/etc.
  const file = PAGE_MAP[req.path];
  if (file) {
    return res.sendFile(path.join(FRONTEND_DIR, file), (err) => { if (err) next(); });
  }
  // fallback to index.html (home)
  res.sendFile(path.join(FRONTEND_DIR, "index.html"), (err) => { if (err) next(); });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Local development — only bind when run directly (not in Vercel serverless)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n  Liora server running:`);
    console.log(`  → Storefront:  http://localhost:${PORT}`);
    console.log(`  → Admin panel: http://localhost:${PORT}/admin/login`);
    console.log(`  → API:         http://localhost:${PORT}/api/products\n`);
  });
}

// Export for Vercel serverless
module.exports = app;
