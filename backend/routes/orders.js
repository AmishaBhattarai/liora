const express = require("express");
const router = express.Router();
const db = require("../utils/db");
const { requireAdmin } = require("../middleware/auth");

const FREE_DELIVERY_THRESHOLD = 5000;
const DELIVERY_FEES = {
  "kathmandu-valley": 100,
  "outside-valley": 150,
};

const VALID_PAYMENT_METHODS = ["cod", "esewa", "khalti", "bank"];
const VALID_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

function calcDeliveryFee(area, subtotal) {
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_FEES[area] != null ? DELIVERY_FEES[area] : DELIVERY_FEES["outside-valley"];
}

// POST /api/orders  - place a new order
router.post("/", (req, res) => {
  const body = req.body || {};
  const { customer, items, paymentMethod, deliveryArea } = body;

  if (!customer || !customer.name || !customer.phone || !customer.address || !customer.city) {
    return res.status(400).json({ error: "Customer name, phone, address and city are required" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }
  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ error: "Invalid payment method" });
  }
  if (!DELIVERY_FEES[deliveryArea]) {
    return res.status(400).json({ error: "Invalid delivery area" });
  }

  const products = db.getProducts();

  // Validate items against catalog and compute totals server-side
  let subtotal = 0;
  const validatedItems = [];
  for (const item of items) {
    const product = products.find((p) => p.id === Number(item.productId));
    if (!product) {
      return res.status(400).json({ error: `Product ${item.productId} not found` });
    }
    const qty = Math.max(1, Number(item.qty) || 1);
    const lineTotal = product.price * qty;
    subtotal += lineTotal;
    validatedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      size: item.size || null,
      color: item.color || null,
      qty,
      image: (product.images && product.images[0]) || null,
      lineTotal,
    });
  }

  const deliveryFee = calcDeliveryFee(deliveryArea, subtotal);
  const total = subtotal + deliveryFee;

  const orders = db.getOrders();
  const newOrder = {
    id: db.nextOrderId(orders),
    orderNumber: db.nextOrderNumber(orders),
    createdAt: new Date().toISOString(),
    customer: {
      name: customer.name,
      phone: customer.phone,
      email: customer.email || "",
      address: customer.address,
      city: customer.city,
      area: customer.area || "",
      notes: customer.notes || "",
    },
    items: validatedItems,
    paymentMethod,
    deliveryArea,
    subtotal,
    deliveryFee,
    total,
    status: "pending",
  };

  orders.push(newOrder);
  db.saveOrders(orders);

  // Reduce stock for ordered items (never below 0)
  validatedItems.forEach((item) => {
    const p = products.find((pr) => pr.id === item.productId);
    if (p) p.stock = Math.max(0, (p.stock || 0) - item.qty);
  });
  db.saveProducts(products);

  res.status(201).json(newOrder);
});

// GET /api/orders/lookup/:orderNumber - public order lookup (for confirmation page)
router.get("/lookup/:orderNumber", (req, res) => {
  const orders = db.getOrders();
  const order = orders.find((o) => o.orderNumber === req.params.orderNumber);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

// ---- Admin-only ----

// GET /api/orders - list all orders
router.get("/", requireAdmin, (req, res) => {
  const orders = db.getOrders();
  const { status } = req.query;
  let result = orders;
  if (status) result = result.filter((o) => o.status === status);
  res.json([...result].reverse());
});

// PATCH /api/orders/:id/status - update order status
router.patch("/:id/status", requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }
  const orders = db.getOrders();
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: "Order not found" });

  order.status = status;
  db.saveOrders(orders);
  res.json(order);
});

module.exports = router;
