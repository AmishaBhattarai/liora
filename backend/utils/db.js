/**
 * Data layer — MongoDB in production (Vercel), JSON-file fallback for local dev.
 *
 * When MONGODB_URI is set the app uses MongoDB Atlas.
 * When it is not set it falls back to the JSON files in backend/data/ so
 * local development works out of the box without any database setup.
 *
 * MongoDB connections are cached at the module level so they survive across
 * hot-reloads locally and across invocations within the same container on Vercel.
 */

const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

const USE_MONGO = !!process.env.MONGODB_URI;
const DATA_DIR = path.join(__dirname, "..", "data");

/* ==========================================================================
   JSON-file backend (local dev fallback)
   ========================================================================== */

function readJSON(name) {
  const file = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf-8").trim();
  return raw ? JSON.parse(raw) : [];
}

function writeJSON(name, data) {
  fs.writeFileSync(path.join(DATA_DIR, `${name}.json`), JSON.stringify(data, null, 2), "utf-8");
}

/* ==========================================================================
   MongoDB backend (production)
   ========================================================================== */

let _client = null;
let _db = null;

async function getMongoDb() {
  if (_db) return _db;

  if (!_client) {
    _client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    await _client.connect();
  }

  _db = _client.db("liora");
  await seedIfEmpty(_db);
  return _db;
}

async function seedIfEmpty(db) {
  const count = await db.collection("products").countDocuments();
  if (count > 0) return;
  const products = require("../data/products.json");
  const categories = require("../data/categories.json");
  const settings = require("../data/settings.json");
  await db.collection("products").insertMany(products);
  await db.collection("categories").insertMany(categories);
  await db.collection("settings").insertOne(settings);
  console.log("Seeded MongoDB with initial product, category and settings data.");
}

/* ==========================================================================
   Unified API — same function signatures whether using Mongo or JSON files
   ========================================================================== */

async function getProducts() {
  if (!USE_MONGO) return readJSON("products");
  const db = await getMongoDb();
  return db.collection("products").find({}, { projection: { _id: 0 } }).toArray();
}

async function saveProducts(products) {
  if (!USE_MONGO) {
    writeJSON("products", products);
    return;
  }
  const db = await getMongoDb();
  if (!products.length) {
    await db.collection("products").deleteMany({});
    return;
  }
  const bulk = products.map((p) => ({
    replaceOne: { filter: { id: p.id }, replacement: { ...p }, upsert: true },
  }));
  await db.collection("products").bulkWrite(bulk);
  const ids = products.map((p) => p.id);
  await db.collection("products").deleteMany({ id: { $nin: ids } });
}

async function getCategories() {
  if (!USE_MONGO) return readJSON("categories");
  const db = await getMongoDb();
  return db.collection("categories").find({}, { projection: { _id: 0 } }).toArray();
}

async function getOrders() {
  if (!USE_MONGO) return readJSON("orders");
  const db = await getMongoDb();
  return db.collection("orders").find({}, { projection: { _id: 0 } }).toArray();
}

async function saveOrders(orders) {
  if (!USE_MONGO) {
    writeJSON("orders", orders);
    return;
  }
  const db = await getMongoDb();
  if (!orders.length) return;
  const bulk = orders.map((o) => ({
    replaceOne: { filter: { id: o.id }, replacement: { ...o }, upsert: true },
  }));
  await db.collection("orders").bulkWrite(bulk);
}

async function getSettings() {
  if (!USE_MONGO) {
    const file = path.join(DATA_DIR, "settings.json");
    if (!fs.existsSync(file)) return {};
    const raw = fs.readFileSync(file, "utf-8").trim();
    return raw ? JSON.parse(raw) : {};
  }
  const db = await getMongoDb();
  const doc = await db.collection("settings").findOne({}, { projection: { _id: 0 } });
  return doc || {};
}

async function saveSettings(settings) {
  if (!USE_MONGO) {
    fs.writeFileSync(path.join(DATA_DIR, "settings.json"), JSON.stringify(settings, null, 2), "utf-8");
    return;
  }
  const db = await getMongoDb();
  await db.collection("settings").replaceOne({}, { ...settings }, { upsert: true });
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
  getSettings,
  saveSettings,
  nextOrderId,
  nextOrderNumber,
};
