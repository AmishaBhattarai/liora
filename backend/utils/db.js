/**
 * Tiny JSON-file "database".
 *
 * This keeps the Liora storefront dependency-free and easy to inspect/back up —
 * everything lives in plain JSON files inside backend/data/.
 *
 * If you outgrow this (high traffic, multiple admins editing at once, etc.)
 * the read/write functions below are the only place you'd need to change to
 * swap in a real database (MongoDB, PostgreSQL, MySQL, etc.) — every route
 * file calls into this module instead of touching files directly.
 */
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readJSON(name) {
  const file = filePath(name);
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf-8").trim();
  if (!raw) return [];
  return JSON.parse(raw);
}

function writeJSON(name, data) {
  const file = filePath(name);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}

// ---- Products ----
function getProducts() {
  return readJSON("products");
}
function saveProducts(products) {
  writeJSON("products", products);
}

// ---- Categories ----
function getCategories() {
  return readJSON("categories");
}

// ---- Orders ----
function getOrders() {
  return readJSON("orders");
}
function saveOrders(orders) {
  writeJSON("orders", orders);
}
function nextOrderId(orders) {
  return orders.reduce((max, o) => Math.max(max, o.id || 0), 0) + 1;
}
function nextOrderNumber(orders) {
  const year = new Date().getFullYear();
  const seq = orders.length + 1;
  return `LIORA-${year}-${String(seq).padStart(4, "0")}`;
}

module.exports = {
  getProducts,
  saveProducts,
  getCategories,
  getOrders,
  saveOrders,
  nextOrderId,
  nextOrderNumber,
};
