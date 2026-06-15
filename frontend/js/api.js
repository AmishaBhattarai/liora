/* ==========================================================================
   LIORA — API helpers
   Thin wrapper around fetch() for the Liora backend (same-origin /api/*).
   ========================================================================== */

const API_BASE = "/api";

/**
 * Build a querystring from a params object, skipping empty values.
 */
function buildQuery(params) {
  if (!params) return "";
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== ""
  );
  if (!entries.length) return "";
  const usp = new URLSearchParams();
  entries.forEach(([k, v]) => usp.append(k, v));
  return `?${usp.toString()}`;
}

async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = localStorage.getItem("liora_admin_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }

  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

const LioraAPI = {
  // ---- Products ----
  getProducts(filters) {
    return apiRequest(`/products${buildQuery(filters)}`);
  },
  getProduct(id) {
    return apiRequest(`/products/${id}`);
  },

  // ---- Categories ----
  getCategories() {
    return apiRequest("/categories");
  },

  // ---- Orders ----
  placeOrder(payload) {
    return apiRequest("/orders", { method: "POST", body: payload });
  },
  lookupOrder(orderNumber) {
    return apiRequest(`/orders/lookup/${encodeURIComponent(orderNumber)}`);
  },

  // ---- Admin ----
  adminLogin(username, password) {
    return apiRequest("/admin/login", { method: "POST", body: { username, password } });
  },
  adminMe() {
    return apiRequest("/admin/me", { auth: true });
  },
  adminGetOrders(status) {
    return apiRequest(`/orders${buildQuery({ status })}`, { auth: true });
  },
  adminUpdateOrderStatus(id, status) {
    return apiRequest(`/orders/${id}/status`, { method: "PATCH", body: { status }, auth: true });
  },
  adminCreateProduct(payload) {
    return apiRequest("/products", { method: "POST", body: payload, auth: true });
  },
  adminUpdateProduct(id, payload) {
    return apiRequest(`/products/${id}`, { method: "PUT", body: payload, auth: true });
  },
  adminDeleteProduct(id) {
    return apiRequest(`/products/${id}`, { method: "DELETE", auth: true });
  },
  async adminUploadImage(file) {
    const token = localStorage.getItem("liora_admin_token");
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`${API_BASE}/admin/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data;
  },

  // ---- Settings ----
  getSettings() {
    return apiRequest("/settings");
  },
  adminUpdateSettings(payload) {
    return apiRequest("/settings", { method: "PUT", body: payload, auth: true });
  },
};

/**
 * Resolve a product image filename to a usable URL.
 */
function productImageUrl(filename) {
  if (!filename) return "/images/products/hero-cover.svg";
  if (filename.startsWith("http") || filename.startsWith("/")) return filename;
  return `/images/products/${filename}`;
}

/**
 * Format a number as Nepali Rupees, e.g. "Rs 1,450"
 */
function formatPrice(amount) {
  const num = Number(amount) || 0;
  return `Rs ${num.toLocaleString("en-IN")}`;
}
