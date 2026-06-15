/* ==========================================================================
   LIORA — Product detail page logic
   Fetches a single product by ?id= and renders the gallery, options,
   add-to-cart controls, stock state, and related products.
   ========================================================================== */

let currentProduct = null;
let selectedSize = null;
let selectedColor = null;
let selectedQty = 1;

function getProductIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get("id"));
}

function stockNoteHTML(stock) {
  if (!stock || stock <= 0) {
    return `<div class="stock-note out">${ICONS.close} Out of stock</div>`;
  }
  if (stock <= 5) {
    return `<div class="stock-note low">${ICONS.check} Only ${stock} left in stock — order soon</div>`;
  }
  return `<div class="stock-note">${ICONS.check} In stock and ready to ship</div>`;
}

function renderProductDetail(product) {
  currentProduct = product;
  selectedSize = product.sizes && product.sizes.length ? product.sizes[0] : null;
  selectedColor = product.colors && product.colors.length ? product.colors[0] : null;
  selectedQty = 1;

  document.title = `${product.name} — Liora`;
  const breadcrumbEl = document.getElementById("breadcrumbProduct");
  if (breadcrumbEl) breadcrumbEl.textContent = product.name;

  const images = product.images && product.images.length ? product.images : ["hero-cover.svg"];

  const sizesHTML = product.sizes && product.sizes.length
    ? `
    <div class="option-group">
      <label class="option-label">
        Size
        <button type="button" class="size-guide-link" onclick="openSizeGuide()">
          ${ICONS.ruler} Size Guide
        </button>
      </label>
      <div class="option-pills" id="sizePills">
        ${product.sizes
          .map(
            (s) =>
              `<button class="option-pill${s === selectedSize ? " active" : ""}" data-value="${s}">${s}</button>`
          )
          .join("")}
      </div>
    </div>`
    : "";

  const colorsHTML = product.colors && product.colors.length
    ? `
    <div class="option-group">
      <label class="option-label">Color</label>
      <div class="option-pills" id="colorPills">
        ${product.colors
          .map(
            (c) =>
              `<button class="option-pill${c === selectedColor ? " active" : ""}" data-value="${c}">${c}</button>`
          )
          .join("")}
      </div>
    </div>`
    : "";

  const sku = `LIORA-${String(product.id).padStart(4, "0")}`;

  document.getElementById("productDetail").innerHTML = `
    <div>
      <div class="product-gallery-main">
        <img id="mainImage" src="${productImageUrl(images[0])}" alt="${product.name}" />
      </div>
      ${
        images.length > 1
          ? `<div class="product-gallery-thumbs">
              ${images
                .map(
                  (img, i) =>
                    `<img src="${productImageUrl(img)}" alt="${product.name} view ${i + 1}" class="${i === 0 ? "active" : ""}" data-src="${productImageUrl(img)}" />`
                )
                .join("")}
            </div>`
          : ""
      }
    </div>
    <div class="product-main">
      <p class="product-category">${categoryLabel(product.category)}</p>
      <h1>${product.name}</h1>
      ${renderStars(product.rating, product.reviews)}
      <div class="product-price">
        <span class="price">${formatPrice(product.price)}</span>
        ${product.originalPrice ? `<span class="price-old">${formatPrice(product.originalPrice)}</span>` : ""}
      </div>
      <p class="product-desc">${product.description || product.shortDescription || ""}</p>

      ${sizesHTML}
      ${colorsHTML}

      <div class="product-actions">
        <div class="qty-stepper">
          <button type="button" id="qtyMinus" aria-label="Decrease quantity">${ICONS.minus}</button>
          <span id="qtyValue">1</span>
          <button type="button" id="qtyPlus" aria-label="Increase quantity">${ICONS.plus}</button>
        </div>
        <button class="btn btn-primary" id="addToCartBtn">Add to Cart</button>
        <button class="btn btn-outline" id="buyNowBtn">Buy Now</button>
        <button class="btn-icon wishlist-btn${isWishlisted(product.id) ? " active" : ""}" id="pdpWishlistBtn" aria-label="Save to wishlist" data-wl-id="${product.id}">
          ${isWishlisted(product.id) ? ICONS.heartFilled : ICONS.heart}
        </button>
      </div>

      ${stockNoteHTML(product.stock)}

      <div class="product-meta-list">
        <div><strong>Category</strong><span>${categoryLabel(product.category)}</span></div>
        <div><strong>SKU</strong><span>${sku}</span></div>
        <div><strong>Delivery</strong><span>All over Nepal — free above Rs 5,000 in Kathmandu Valley</span></div>
        <div><strong>Payment</strong><span>eSewa, Khalti, Bank Transfer, Cash on Delivery</span></div>
      </div>
    </div>
  `;

  wireProductDetailEvents(product, images);
}

function wireProductDetailEvents(product, images) {
  // Gallery thumbnails
  document.querySelectorAll(".product-gallery-thumbs img").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      document.getElementById("mainImage").src = thumb.dataset.src;
      document.querySelectorAll(".product-gallery-thumbs img").forEach((t) => t.classList.remove("active"));
      thumb.classList.add("active");
    });
  });

  // Size pills
  const sizePills = document.getElementById("sizePills");
  if (sizePills) {
    sizePills.querySelectorAll(".option-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        selectedSize = pill.dataset.value;
        sizePills.querySelectorAll(".option-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
      });
    });
  }

  // Color pills
  const colorPills = document.getElementById("colorPills");
  if (colorPills) {
    colorPills.querySelectorAll(".option-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        selectedColor = pill.dataset.value;
        colorPills.querySelectorAll(".option-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
      });
    });
  }

  // Quantity stepper
  const qtyValue = document.getElementById("qtyValue");
  document.getElementById("qtyMinus").addEventListener("click", () => {
    selectedQty = Math.max(1, selectedQty - 1);
    qtyValue.textContent = selectedQty;
  });
  document.getElementById("qtyPlus").addEventListener("click", () => {
    const max = product.stock && product.stock > 0 ? product.stock : 99;
    selectedQty = Math.min(max, selectedQty + 1);
    qtyValue.textContent = selectedQty;
  });

  // Add to cart
  const addBtn = document.getElementById("addToCartBtn");
  const buyBtn = document.getElementById("buyNowBtn");
  const outOfStock = !product.stock || product.stock <= 0;

  if (outOfStock) {
    addBtn.disabled = true;
    buyBtn.disabled = true;
    addBtn.classList.add("disabled");
    buyBtn.classList.add("disabled");
  }

  function addCurrentToCart() {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: images[0],
      size: selectedSize,
      color: selectedColor,
      qty: selectedQty,
      stock: product.stock,
    });
  }

  addBtn.addEventListener("click", () => {
    addCurrentToCart();
    showToast(`${product.name} added to cart`);
  });

  buyBtn.addEventListener("click", () => {
    addCurrentToCart();
    window.location.href = "/checkout.html";
  });

  // Wishlist toggle
  const wlBtn = document.getElementById("pdpWishlistBtn");
  if (wlBtn) {
    wlBtn.addEventListener("click", () => {
      const added = toggleWishlist(product.id);
      wlBtn.classList.toggle("active", added);
      wlBtn.innerHTML = added ? ICONS.heartFilled : ICONS.heart;
      showToast(added ? "Saved to wishlist" : "Removed from wishlist");
    });
  }

  // Sticky mobile CTA
  const stickyCta = document.getElementById("stickyCta");
  const stickyAddBtn = document.getElementById("stickyAddBtn");
  if (stickyCta) {
    document.getElementById("stickyName").textContent = product.name;
    document.getElementById("stickyPrice").textContent = formatPrice(product.price);
    stickyCta.style.display = "";
    if (outOfStock) stickyAddBtn.disabled = true;
    stickyAddBtn?.addEventListener("click", () => {
      addCurrentToCart();
      showToast(`${product.name} added to cart`);
    });
  }
}

async function renderRelatedProducts(product) {
  const section = document.getElementById("relatedSection");
  const grid = document.getElementById("relatedGrid");
  if (!section || !grid) return;

  try {
    const products = await LioraAPI.getProducts({ category: product.category });
    const related = products.filter((p) => p.id !== product.id).slice(0, 4);
    if (!related.length) return;

    grid.innerHTML = related.map((p) => productCardHTML(p)).join("");
    wireQuickAddButtons(grid, related);
    section.style.display = "";
  } catch (err) {
    // silently skip related products on error
  }
}

async function initProductDetail() {
  const id = getProductIdFromURL();
  const container = document.getElementById("productDetail");

  if (!id) {
    container.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>This product may have been removed. <a href="/shop.html">Browse the shop</a> instead.</p></div>`;
    return;
  }

  try {
    const product = await LioraAPI.getProduct(id);
    renderProductDetail(product);
    renderRelatedProducts(product);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>This product may have been removed. <a href="/shop.html">Browse the shop</a> instead.</p></div>`;
  }
}

document.addEventListener("DOMContentLoaded", initProductDetail);
