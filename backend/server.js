require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const productsRouter = require("./routes/products");
const categoriesRouter = require("./routes/categories");
const ordersRouter = require("./routes/orders");
const adminRouter = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// ---- API routes ----
app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/admin", adminRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", store: "Liora", time: new Date().toISOString() });
});

// ---- Serve the frontend (static site) ----
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");
app.use(express.static(FRONTEND_DIR));

// Fallback to index.html for unknown non-API routes (nice URLs without .html)
app.get(/^\/(?!api).*/, (req, res, next) => {
  if (path.extname(req.path)) return next(); // let static handle real files (css/js/images/etc.)
  res.sendFile(path.join(FRONTEND_DIR, "index.html"), (err) => {
    if (err) next();
  });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Local development — only bind when run directly (not in Vercel serverless)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n  Liora server running:`);
    console.log(`  → Storefront:  http://localhost:${PORT}`);
    console.log(`  → Admin panel: http://localhost:${PORT}/admin/login.html`);
    console.log(`  → API:         http://localhost:${PORT}/api/products\n`);
  });
}

// Export for Vercel serverless
module.exports = app;
