/* ==========================================================================
   LIORA — Shop catalog logic
   Fetches all products + categories once, then filters/sorts/searches
   entirely client-side for instant interaction. State is synced with the
   URL query string so links like /shop.html?category=plus-size work.
   ========================================================================== */

let ALL_PRODUCTS = [];
let ALL_CATEGORIES = [];

const shopState = {
  categories: new Set(),
  badges: new Set(),
  search: "",
  sort: "featured",
  minPrice: null,
  maxPrice: null,
};

function readStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("category")) shopState.categories.add(params.get("category"));
  if (params.get("search")) shopState.search = params.get("search");
  if (params.get("sort")) shopState.sort = params.get("sort");
  if (params.get("minPrice")) shopState.minPrice = Number(params.get("minPrice"));
  if (params.get("maxPrice")) shopState.maxPrice = Number(params.get("maxPrice"));
  if (params.get("badge")) shopState.badges.add(params.get("badge"));
}

function writeStateToURL() {
  const params = new URLSearchParams();
  if (shopState.categories.size === 1) {
    params.set("category", [...shopState.categories][0]);
  }
  if (shopState.search) params.set("search", shopState.search);
  if (shopState.sort !== "featured") params.set("sort", shopState.sort);
  if (shopState.minPrice != null) params.set("minPrice", shopState.minPrice);
  if (shopState.maxPrice != null) params.set("maxPrice", shopState.maxPrice);
  if (shopState.badges.size === 1) params.set("badge", [...shopState.badges][0]);

  const qs = params.toString();
  history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
}

function getFilteredProducts() {
  let products = [...ALL_PRODUCTS];

  if (shopState.categories.size) {
    products = products.filter((p) => shopState.categories.has(p.category));
  }
  if (shopState.badges.size) {
    products = products.filter((p) => p.badge && shopState.badges.has(p.badge));
  }
  if (shopState.search) {
    const q = shopState.search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.shortDescription || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    );
  }
  if (shopState.minPrice != null && !Number.isNaN(shopState.minPrice)) {
    products = products.filter((p) => p.price >= shopState.minPrice);
  }
  if (shopState.maxPrice != null && !Number.isNaN(shopState.maxPrice)) {
    products = products.filter((p) => p.price <= shopState.maxPrice);
  }

  switch (shopState.sort) {
    case "price-asc":
      products.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      products.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    case "newest":
      products.sort((a, b) => b.id - a.id);
      break;
    default:
      break; // "featured" — keep catalog order
  }

  return products;
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyState");
  const resultCount = document.getElementById("resultCount");
  if (!grid) return;

  const filtered = getFilteredProducts();

  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "product" : "products"} found`;

  if (!filtered.length) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  grid.innerHTML = filtered.map((p) => productCardHTML(p)).join("");
  wireQuickAddButtons(grid, filtered);
}

function renderCategoryFilters() {
  const el = document.getElementById("categoryFilters");
  if (!el) return;
  el.innerHTML = ALL_CATEGORIES.map(
    (cat) => `
    <label>
      <input type="checkbox" name="category" value="${cat.slug}" ${shopState.categories.has(cat.slug) ? "checked" : ""} />
      <span>${cat.name} (${cat.count})</span>
    </label>`
  ).join("");

  el.querySelectorAll('input[name="category"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) shopState.categories.add(input.value);
      else shopState.categories.delete(input.value);
      writeStateToURL();
      updateShopHeader();
      renderProducts();
    });
  });
}

function syncControlsFromState() {
  const minInput = document.getElementById("minPrice");
  const maxInput = document.getElementById("maxPrice");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");

  if (minInput && shopState.minPrice != null) minInput.value = shopState.minPrice;
  if (maxInput && shopState.maxPrice != null) maxInput.value = shopState.maxPrice;
  if (searchInput) searchInput.value = shopState.search;
  if (sortSelect) sortSelect.value = shopState.sort;

  document.querySelectorAll('input[name="badge"]').forEach((input) => {
    input.checked = shopState.badges.has(input.value);
  });
}

function updateShopHeader() {
  const titleEl = document.getElementById("shopTitle");
  const subEl = document.getElementById("shopSubtitle");
  if (!titleEl || !subEl) return;

  if (shopState.categories.size === 1) {
    const slug = [...shopState.categories][0];
    const cat = ALL_CATEGORIES.find((c) => c.slug === slug);
    if (cat) {
      titleEl.textContent = cat.name;
      subEl.textContent = cat.description || cat.tagline || "";
      return;
    }
  }

  titleEl.textContent = "Shop All";
  subEl.textContent =
    "Thoughtfully designed essentials for every body, every occasion — delivered all over Nepal.";
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function wireFilterEvents() {
  const minInput = document.getElementById("minPrice");
  const maxInput = document.getElementById("maxPrice");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const clearBtn = document.getElementById("clearFilters");

  const applyPrice = debounce(() => {
    const minVal = minInput.value.trim();
    const maxVal = maxInput.value.trim();
    shopState.minPrice = minVal === "" ? null : Number(minVal);
    shopState.maxPrice = maxVal === "" ? null : Number(maxVal);
    writeStateToURL();
    renderProducts();
  }, 400);

  if (minInput) minInput.addEventListener("input", applyPrice);
  if (maxInput) maxInput.addEventListener("input", applyPrice);

  if (searchInput) {
    searchInput.addEventListener(
      "input",
      debounce(() => {
        shopState.search = searchInput.value.trim();
        writeStateToURL();
        renderProducts();
      }, 300)
    );
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      shopState.sort = sortSelect.value;
      writeStateToURL();
      renderProducts();
    });
  }

  document.querySelectorAll('input[name="badge"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) shopState.badges.add(input.value);
      else shopState.badges.delete(input.value);
      writeStateToURL();
      renderProducts();
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      shopState.categories.clear();
      shopState.badges.clear();
      shopState.search = "";
      shopState.sort = "featured";
      shopState.minPrice = null;
      shopState.maxPrice = null;
      writeStateToURL();
      renderCategoryFilters();
      syncControlsFromState();
      if (minInput) minInput.value = "";
      if (maxInput) maxInput.value = "";
      updateShopHeader();
      renderProducts();
    });
  }
}

async function initShop() {
  const resultCount = document.getElementById("resultCount");
  try {
    [ALL_PRODUCTS, ALL_CATEGORIES] = await Promise.all([
      LioraAPI.getProducts(),
      LioraAPI.getCategories(),
    ]);
  } catch (err) {
    if (resultCount) resultCount.textContent = "Unable to load products right now.";
    return;
  }

  readStateFromURL();
  renderCategoryFilters();
  syncControlsFromState();
  updateShopHeader();
  renderProducts();
  wireFilterEvents();
}

document.addEventListener("DOMContentLoaded", initShop);
