/* ==========================================================================
   LIORA — Admin panel logic
   Handles login, and on the dashboard: product CRUD (with image upload)
   and order status management.
   ========================================================================== */

const ADMIN_TOKEN_KEY = "liora_admin_token";

const EDIT_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

const TRASH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';

const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const PAYMENT_LABELS_ADMIN = {
  cod: "Cash on Delivery",
  esewa: "eSewa",
  khalti: "Khalti",
  bank: "Bank Transfer",
};

/* ==========================================================================
   Login page
   ========================================================================== */

function initLoginPage() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  // If already logged in with a valid token, skip straight to the dashboard.
  (async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) return;
    try {
      await LioraAPI.adminMe();
      window.location.href = "/admin/dashboard";
    } catch (err) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  })();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const errorEl = document.getElementById("loginError");
    const btn = document.getElementById("loginBtn");

    errorEl.classList.remove("show");
    btn.disabled = true;
    btn.textContent = "Logging in...";

    try {
      const { token } = await LioraAPI.adminLogin(username, password);
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
      window.location.href = "/admin/dashboard";
    } catch (err) {
      errorEl.textContent = err.message || "Invalid username or password.";
      errorEl.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Log In";
    }
  });
}

/* ==========================================================================
   Dashboard — shared state
   ========================================================================== */

let dashboardProducts = [];

/* ---- Tabs ---- */
const TAB_TITLES = { products: "Products", orders: "Orders", settings: "Settings" };

function wireTabs() {
  const tabs = document.querySelectorAll(".admin-tab");
  const title = document.getElementById("dashboardTitle");
  const addBtn = document.getElementById("addProductBtn");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      document.querySelectorAll(".admin-panel").forEach((p) => p.classList.remove("active"));
      const target = document.getElementById(`${tab.dataset.tab}Panel`);
      if (target) target.classList.add("active");

      title.textContent = TAB_TITLES[tab.dataset.tab] || tab.dataset.tab;
      addBtn.style.display = tab.dataset.tab === "products" ? "" : "none";
    });
  });
}

/* ---- Logout ---- */
function wireLogout() {
  const btn = document.getElementById("logoutBtn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    window.location.href = "/admin/login";
  });
}

/* ==========================================================================
   Products
   ========================================================================== */

function productRowHTML(p) {
  const img = productImageUrl(p.images && p.images[0]);
  const priceCell = p.originalPrice
    ? `${formatPrice(p.price)} <span style="text-decoration:line-through;color:var(--muted);font-size:0.8rem;">${formatPrice(p.originalPrice)}</span>`
    : formatPrice(p.price);

  return `
  <tr data-id="${p.id}">
    <td><img class="thumb" src="${img}" alt="${p.name}" /></td>
    <td>${p.name}</td>
    <td>${categoryLabel(p.category)}</td>
    <td class="num">${priceCell}</td>
    <td>${p.stock}</td>
    <td>${p.badge || "—"}</td>
    <td>${(p.rating || 0).toFixed(1)} (${p.reviews || 0})</td>
    <td>
      <div class="admin-row-actions">
        <button class="admin-icon-btn edit-btn" aria-label="Edit" title="Edit">${EDIT_ICON}</button>
        <button class="admin-icon-btn danger delete-btn" aria-label="Delete" title="Delete">${TRASH_ICON}</button>
      </div>
    </td>
  </tr>`;
}

async function loadProducts() {
  const tbody = document.getElementById("productsTableBody");
  try {
    dashboardProducts = await LioraAPI.getProducts();
    if (!dashboardProducts.length) {
      tbody.innerHTML = `<tr class="admin-empty-row"><td colspan="8">No products yet. Click "Add Product" to create one.</td></tr>`;
      return;
    }
    tbody.innerHTML = dashboardProducts.map(productRowHTML).join("");
    wireProductRowActions();
  } catch (err) {
    tbody.innerHTML = `<tr class="admin-empty-row"><td colspan="8">Failed to load products.</td></tr>`;
  }
}

function wireProductRowActions() {
  document.querySelectorAll("#productsTableBody tr[data-id]").forEach((row) => {
    const id = Number(row.dataset.id);
    const product = dashboardProducts.find((p) => p.id === id);

    row.querySelector(".edit-btn").addEventListener("click", () => openProductModal(product));
    row.querySelector(".delete-btn").addEventListener("click", () => deleteProduct(product));
  });
}

async function deleteProduct(product) {
  if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
  try {
    await LioraAPI.adminDeleteProduct(product.id);
    showToast(`${product.name} deleted`);
    await loadProducts();
  } catch (err) {
    showToast(err.message || "Failed to delete product");
  }
}

/* ---- Product modal ---- */

let currentProductImage = null; // filename of image currently set on the product (for edit mode)

function openProductModal(product) {
  const backdrop = document.getElementById("productModalBackdrop");
  const title = document.getElementById("productModalTitle");
  const form = document.getElementById("productForm");
  form.reset();

  const preview = document.getElementById("productImagePreview");
  document.getElementById("productImageFile").value = "";

  if (product) {
    title.textContent = "Edit Product";
    document.getElementById("productId").value = product.id;
    document.getElementById("productName").value = product.name || "";
    document.getElementById("productCategory").value = product.category || "bras";
    document.getElementById("productBadge").value = product.badge || "";
    document.getElementById("productPrice").value = product.price || 0;
    document.getElementById("productOriginalPrice").value = product.originalPrice || "";
    document.getElementById("productStock").value = product.stock || 0;
    document.getElementById("productRating").value = product.rating || 0;
    document.getElementById("productReviews").value = product.reviews || 0;
    document.getElementById("productSizes").value = (product.sizes || []).join(", ");
    document.getElementById("productColors").value = (product.colors || []).join(", ");
    document.getElementById("productShortDesc").value = product.shortDescription || "";
    document.getElementById("productDesc").value = product.description || "";
    currentProductImage = product.images && product.images[0] ? product.images[0] : null;
    preview.src = productImageUrl(currentProductImage);
  } else {
    title.textContent = "Add Product";
    document.getElementById("productId").value = "";
    document.getElementById("productCategory").value = "bras";
    document.getElementById("productBadge").value = "";
    document.getElementById("productRating").value = 0;
    document.getElementById("productReviews").value = 0;
    currentProductImage = null;
    preview.src = "/images/products/hero-cover.svg";
  }

  backdrop.classList.remove("hidden");
}

function closeProductModal() {
  document.getElementById("productModalBackdrop").classList.add("hidden");
}

function wireProductModal() {
  document.getElementById("addProductBtn").addEventListener("click", () => openProductModal(null));
  document.getElementById("cancelProductBtn").addEventListener("click", closeProductModal);

  document.getElementById("productModalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "productModalBackdrop") closeProductModal();
  });

  document.getElementById("productImageFile").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const preview = document.getElementById("productImagePreview");
    const reader = new FileReader();
    reader.onload = (ev) => (preview.src = ev.target.result);
    reader.readAsDataURL(file);
  });

  document.getElementById("productForm").addEventListener("submit", handleProductFormSubmit);
}

function parseListInput(value) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function handleProductFormSubmit(e) {
  e.preventDefault();
  const saveBtn = document.getElementById("saveProductBtn");
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

  try {
    let imageFilename = currentProductImage;

    const fileInput = document.getElementById("productImageFile");
    if (fileInput.files[0]) {
      const uploadResult = await LioraAPI.adminUploadImage(fileInput.files[0]);
      imageFilename = uploadResult.filename;
    }

    const id = document.getElementById("productId").value;
    const originalPriceVal = document.getElementById("productOriginalPrice").value;

    const payload = {
      name: document.getElementById("productName").value.trim(),
      category: document.getElementById("productCategory").value,
      price: Number(document.getElementById("productPrice").value),
      originalPrice: originalPriceVal === "" ? null : Number(originalPriceVal),
      stock: Number(document.getElementById("productStock").value),
      badge: document.getElementById("productBadge").value || null,
      rating: Number(document.getElementById("productRating").value) || 0,
      reviews: Number(document.getElementById("productReviews").value) || 0,
      sizes: parseListInput(document.getElementById("productSizes").value),
      colors: parseListInput(document.getElementById("productColors").value),
      shortDescription: document.getElementById("productShortDesc").value.trim(),
      description: document.getElementById("productDesc").value.trim(),
      images: imageFilename ? [imageFilename] : ["hero-cover.svg"],
    };

    if (id) {
      await LioraAPI.adminUpdateProduct(id, payload);
      showToast("Product updated");
    } else {
      await LioraAPI.adminCreateProduct(payload);
      showToast("Product created");
    }

    closeProductModal();
    await loadProducts();
  } catch (err) {
    showToast(err.message || "Failed to save product");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Product";
  }
}

/* ==========================================================================
   Orders
   ========================================================================== */

function orderRowHTML(order) {
  const itemCount = order.items.reduce((sum, i) => sum + i.qty, 0);
  const date = new Date(order.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const options = ORDER_STATUSES.map(
    (s) => `<option value="${s}" ${s === order.status ? "selected" : ""}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`
  ).join("");

  return `
  <tr data-id="${order.id}">
    <td>${order.orderNumber}</td>
    <td>${order.customer.name}<br/><span style="font-size:0.78rem;color:var(--muted);">${order.customer.phone}</span></td>
    <td>${date}</td>
    <td>${itemCount}</td>
    <td class="num">${formatPrice(order.total)}</td>
    <td>${PAYMENT_LABELS_ADMIN[order.paymentMethod] || order.paymentMethod}</td>
    <td>
      <select class="status-select" data-id="${order.id}">${options}</select>
    </td>
  </tr>`;
}

async function loadOrders() {
  const tbody = document.getElementById("ordersTableBody");
  try {
    const orders = await LioraAPI.adminGetOrders();
    if (!orders.length) {
      tbody.innerHTML = `<tr class="admin-empty-row"><td colspan="7">No orders yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = orders.map(orderRowHTML).join("");
    wireOrderStatusSelects();
  } catch (err) {
    tbody.innerHTML = `<tr class="admin-empty-row"><td colspan="7">Failed to load orders.</td></tr>`;
  }
}

function wireOrderStatusSelects() {
  document.querySelectorAll(".status-select").forEach((select) => {
    select.addEventListener("change", async () => {
      const id = select.dataset.id;
      const newStatus = select.value;
      try {
        await LioraAPI.adminUpdateOrderStatus(id, newStatus);
        showToast(`Order status updated to ${newStatus}`);
      } catch (err) {
        showToast(err.message || "Failed to update order status");
      }
    });
  });
}

/* ==========================================================================
   Dashboard init
   ========================================================================== */

async function initDashboard() {
  const tbody = document.getElementById("productsTableBody");
  if (!tbody) return;

  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) {
    window.location.href = "/admin/login";
    return;
  }

  try {
    await LioraAPI.adminMe();
  } catch (err) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    window.location.href = "/admin/login";
    return;
  }

  wireTabs();
  wireLogout();
  wireProductModal();
  wireSettingsForm();

  await Promise.all([loadProducts(), loadOrders(), loadSettings()]);
}

/* ==========================================================================
   Settings
   ========================================================================== */

async function loadSettings() {
  const panel = document.getElementById("settingsPanel");
  if (!panel) return;
  try {
    const s = await LioraAPI.getSettings();
    document.getElementById("settingEmail").value     = s.email     || "";
    document.getElementById("settingPhone").value     = s.phone     || "";
    document.getElementById("settingAddress").value   = s.address   || "";
    document.getElementById("settingHours").value     = s.hours     || "";
    document.getElementById("settingFacebook").value  = s.facebook  || "";
    document.getElementById("settingInstagram").value = s.instagram || "";
    document.getElementById("settingTiktok").value    = s.tiktok    || "";
  } catch (e) {
    // leave fields empty on error
  }
}

function wireSettingsForm() {
  const form = document.getElementById("settingsForm");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("saveSettingsBtn");
    btn.disabled = true;
    btn.textContent = "Saving…";
    try {
      await LioraAPI.adminUpdateSettings({
        email:     document.getElementById("settingEmail").value.trim(),
        phone:     document.getElementById("settingPhone").value.trim(),
        address:   document.getElementById("settingAddress").value.trim(),
        hours:     document.getElementById("settingHours").value.trim(),
        facebook:  document.getElementById("settingFacebook").value.trim(),
        instagram: document.getElementById("settingInstagram").value.trim(),
        tiktok:    document.getElementById("settingTiktok").value.trim(),
      });
      showToast("Settings saved successfully.");
    } catch (err) {
      showToast(err.message || "Failed to save settings.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Save Settings";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initLoginPage();
  initDashboard();
});
