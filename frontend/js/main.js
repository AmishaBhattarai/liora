/* ==========================================================================
   LIORA — Shared site chrome
   Renders the header / footer / mobile nav into every page, plus small
   shared UI helpers (toast notifications, icon set, star ratings).
   ========================================================================== */

const ICONS = {
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starOutline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 5.5 1 8.5-2 6-7 9.5-9 9.5z"/><path d="M9 16C2.5 16 2.5 7 2.5 7s8 0 8 9z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.91.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
  mapPin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.5" y2="6.5"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M16.5 2c.3 2.4 1.8 4 4.5 4.2v3c-1.7 0-3.2-.5-4.5-1.4v6.6a5.4 5.4 0 1 1-5.4-5.4c.3 0 .6 0 .9.1v3.1a2.4 2.4 0 1 0 1.7 2.3V2h2.8z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
  heartFilled: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>',
};

/**
 * Render a star rating row as HTML, e.g. ★★★★☆ 4.6 (38)
 */
function renderStars(rating, reviews) {
  const full = Math.round(rating || 0);
  let stars = "";
  for (let i = 0; i < 5; i++) {
    stars += i < full ? ICONS.star : ICONS.starOutline;
  }
  let label = `<span>${(rating || 0).toFixed(1)}</span>`;
  if (reviews !== undefined) {
    label += `<span>(${reviews} reviews)</span>`;
  }
  return `<div class="product-rating">${stars}${label}</div>`;
}

/**
 * The signature curve divider — an open arc echoing the LIORA emblem.
 * `flip` mirrors it vertically; `tone` picks the stroke color.
 */
function curveDividerSVG(tone = "var(--gold)", flip = false) {
  const transform = flip ? ' transform="scale(1,-1) translate(0,-70)"' : "";
  return `<div class="curve-divider"><svg viewBox="0 0 1200 70" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"${transform}>
    <path d="M0 60 C 250 -10, 950 130, 1200 10" fill="none" stroke="${tone}" stroke-width="1.5" opacity="0.55"/>
    <path d="M0 70 C 300 20, 900 90, 1200 30" fill="none" stroke="var(--sage-light)" stroke-width="1" opacity="0.35"/>
  </svg></div>`;
}

const NAV_LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/shop", label: "Shop", key: "shop" },
  { href: "/about", label: "About", key: "about" },
  { href: "/contact", label: "Contact", key: "contact" },
];

function headerHTML(active) {
  const links = NAV_LINKS.map(
    (l) => `<a href="${l.href}" class="${l.key === active ? "active" : ""}">${l.label}</a>`
  ).join("");

  return `
  <div class="announcement-bar">
    <strong>Free delivery</strong> on orders above Rs 5,000 &nbsp;•&nbsp; Delivery all over Nepal
  </div>
  <nav class="navbar container">
    <a href="/" class="brand">
      <img src="/images/brand/logo-icon-256.png" alt="Liora emblem" />
      <span class="brand-text">
        <span class="brand-name">LIORA</span>
        <span class="brand-tagline">Luxury that fits every curve</span>
      </span>
    </a>
    <div class="nav-links">${links}</div>
    <div class="nav-actions">
      <button class="btn-icon" id="searchToggle" aria-label="Search">${ICONS.search}</button>
      <a href="/cart" class="btn-icon cart-link" aria-label="Cart">
        ${ICONS.cart}
        <span class="cart-count">0</span>
      </a>
      <button class="nav-toggle" aria-label="Open menu" id="navToggle">${ICONS.menu}</button>
    </div>
  </nav>
  <div class="mobile-nav" id="mobileNav">
    <div class="mobile-nav-backdrop"></div>
    <div class="mobile-nav-panel">
      <button class="mobile-nav-close" aria-label="Close menu" id="navClose">${ICONS.close}</button>
      ${NAV_LINKS.map((l) => `<a href="${l.href}">${l.label}</a>`).join("")}
      <a href="/cart">Cart</a>
    </div>
  </div>`;
}

function footerHTML(s) {
  const year = new Date().getFullYear();
  const fb    = (s && s.facebook)  || "#";
  const ig    = (s && s.instagram) || "#";
  const tt    = (s && s.tiktok)    || "#";
  const addr  = (s && s.address)   || "Kathmandu, Nepal";
  const phone = (s && s.phone)     ? `+977 ${s.phone}` : "";
  const email = (s && s.email)     || "";
  const hours = (s && s.hours)     || "";
  return `
  <div class="container">
    <div class="footer-grid">
      <div class="footer-col footer-brand">
        <a href="/" class="brand">
          <img src="/images/brand/logo-icon-256.png" alt="Liora emblem" />
          <span class="brand-text">
            <span class="brand-name">LIORA</span>
          </span>
        </a>
        <p>Luxury that fits every curve. Thoughtfully designed bras, panties, plus-size essentials, night suits, honeymoon sets and slippers — delivered all over Nepal.</p>
        <div class="footer-social">
          <a href="${fb}" aria-label="Facebook" target="_blank" rel="noopener">${ICONS.facebook}</a>
          <a href="${ig}" aria-label="Instagram" target="_blank" rel="noopener">${ICONS.instagram}</a>
          <a href="${tt}" aria-label="TikTok" target="_blank" rel="noopener">${ICONS.tiktok}</a>
        </div>
      </div>
      <div class="footer-col">
        <h4>Shop</h4>
        <ul>
          <li><a href="/shop?category=bras">Bras</a></li>
          <li><a href="/shop?category=panties">Panties</a></li>
          <li><a href="/shop?category=plus-size">Plus Size</a></li>
          <li><a href="/shop?category=night-suits">Night Suits</a></li>
          <li><a href="/shop?category=honeymoon">Honeymoon Sets</a></li>
          <li><a href="/shop?category=slippers">Slippers</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Customer Care</h4>
        <ul>
          <li><a href="/about">About Liora</a></li>
          <li><a href="/contact">Contact Us</a></li>
          <li><a href="/contact#track">Track Order</a></li>
          <li><a href="javascript:void(0)" onclick="openSizeGuide()">Size Guide</a></li>
          <li><a href="/contact">Returns &amp; Exchanges</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Get In Touch</h4>
        <address>
          ${addr}${phone ? `<br/>${phone}` : ""}${email ? `<br/><a href="mailto:${email}" style="color:inherit;">${email}</a>` : ""}${hours ? `<br/>${hours}` : ""}
        </address>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${year} Liora. All rights reserved.</span>
      <div class="payment-badges">
        <span>eSewa</span>
        <span>Khalti</span>
        <span>Bank Transfer</span>
        <span>Cash on Delivery</span>
      </div>
    </div>
  </div>`;
}

function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const close = document.getElementById("navClose");
  const panel = document.getElementById("mobileNav");
  if (!toggle || !panel) return;

  const open = () => panel.classList.add("open");
  const shut = () => panel.classList.remove("open");

  toggle.addEventListener("click", open);
  close.addEventListener("click", shut);
  panel.querySelector(".mobile-nav-backdrop").addEventListener("click", shut);
  panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", shut));
}

let _cachedSettings = null;

async function fetchSiteSettings() {
  if (_cachedSettings) return _cachedSettings;
  try {
    _cachedSettings = await LioraAPI.getSettings();
  } catch (e) {
    _cachedSettings = {};
  }
  return _cachedSettings;
}

/**
 * Render the shared header + footer into #site-header / #site-footer.
 * Call this once on each page, passing the active nav key.
 */
async function renderChrome(active) {
  const headerEl = document.getElementById("site-header");
  const footerEl = document.getElementById("site-footer");
  if (headerEl) headerEl.innerHTML = headerHTML(active);
  const settings = await fetchSiteSettings();
  if (footerEl) footerEl.innerHTML = footerHTML(settings);
  initMobileNav();
  updateCartBadge();
  const searchToggle = document.getElementById("searchToggle");
  if (searchToggle) searchToggle.addEventListener("click", openSearchModal);
  initAnnouncement();
}

/**
 * Show a small toast notification in the bottom-right corner.
 */
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="toast-icon">${ICONS.check}</span><span class="toast-message"></span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector(".toast-message").textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/**
 * Render a single product card for use in grids (home bestsellers, shop catalog).
 */
function categoryLabel(slug) {
  return (slug || "")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const COLOR_HEX = {
  black: "#1c1c1c", white: "#f5f5f5", navy: "#0A3472", beige: "#c8a87a",
  pink: "#f4a0b0", red: "#c8394a", purple: "#7b4fa6", blue: "#2e5fa3",
  green: "#3d7a4a", gold: "#c9a66b", maroon: "#800020", sage: "#537e5e",
  blush: "#f4c0be", ivory: "#f8f4ea", grey: "#9e9e9e", gray: "#9e9e9e",
  caramel: "#c07850", peach: "#ffcba4", lavender: "#c9a8e0", charcoal: "#3c3c3c",
  champagne: "#e8d5b0", "dusty rose": "#c0848a", nude: "#d4a07a",
};

function colorDotHTML(colorName) {
  const key = (colorName || "").toLowerCase();
  const hex = COLOR_HEX[key] || "#ccc";
  const light = ["white", "ivory", "beige", "champagne", "peach"].includes(key);
  return `<span class="color-dot${light ? " light" : ""}" style="background:${hex}" title="${colorName}"></span>`;
}

const WISHLIST_KEY = "liora_wishlist";
function getWishlist() {
  try { return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]"); } catch { return []; }
}
function isWishlisted(id) { return getWishlist().includes(Number(id)); }
function toggleWishlist(id) {
  id = Number(id);
  let list = getWishlist();
  if (list.includes(id)) { list = list.filter((x) => x !== id); }
  else { list.push(id); }
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  return list.includes(id);
}

function productCardHTML(product) {
  const { id, name, category, price, originalPrice, images, badge, rating, reviews, colors } = product;
  let badgeClass = "";
  if (badge === "New") badgeClass = "badge-new";
  else if (badge === "Plus Size Friendly") badgeClass = "badge-plus";

  const savings = originalPrice && originalPrice > price
    ? Math.round((1 - price / originalPrice) * 100) : 0;

  const swatchesHTML = colors && colors.length
    ? `<div class="color-swatches">${colors.slice(0, 4).map(colorDotHTML).join("")}</div>` : "";

  const wishlisted = isWishlisted(id);

  return `
  <div class="product-card">
    <div class="product-thumb">
      <a href="/product?id=${id}">
        <img src="${productImageUrl(images && images[0])}" alt="${name}" loading="lazy" />
      </a>
      ${badge ? `<span class="product-badge ${badgeClass}">${badge}</span>` : ""}
      <button class="wishlist-btn${wishlisted ? " active" : ""}" data-wl-id="${id}" aria-label="Save to wishlist">
        ${wishlisted ? ICONS.heartFilled : ICONS.heart}
      </button>
      <div class="product-quick-add">
        <button class="btn btn-primary btn-sm quick-add-btn" data-id="${id}">Quick Add</button>
      </div>
    </div>
    <div class="product-info">
      <p class="product-category">${categoryLabel(category)}</p>
      <h3><a href="/product?id=${id}">${name}</a></h3>
      <div class="product-price">
        <span class="price">${formatPrice(price)}</span>
        ${originalPrice ? `<span class="price-old">${formatPrice(originalPrice)}</span>` : ""}
        ${savings ? `<span class="savings-pct">−${savings}%</span>` : ""}
      </div>
      ${renderStars(rating, reviews)}
      ${swatchesHTML}
    </div>
  </div>`;
}

/**
 * Wire up `.quick-add-btn` buttons within a container — adds the product's
 * default size/color to the cart and shows a toast confirmation.
 * `products` is an array of product objects (as returned by the API) used to
 * look up details for the clicked product id.
 */
function wireQuickAddButtons(container, products) {
  container.querySelectorAll(".quick-add-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = Number(btn.dataset.id);
      const product = products.find((p) => p.id === id);
      if (!product) return;
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images && product.images[0],
        size: product.sizes && product.sizes[0] ? product.sizes[0] : null,
        color: product.colors && product.colors[0] ? product.colors[0] : null,
        qty: 1,
        stock: product.stock,
      });
      showToast(`${product.name} added to cart`);
    });
  });
  wireWishlistButtons(container);
}

function wireWishlistButtons(container) {
  container.querySelectorAll(".wishlist-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = Number(btn.dataset.wlId);
      const added = toggleWishlist(id);
      btn.classList.toggle("active", added);
      btn.innerHTML = added ? ICONS.heartFilled : ICONS.heart;
      showToast(added ? "Saved to wishlist" : "Removed from wishlist");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const active = document.body.dataset.page || "";
  renderChrome(active);
  initScrollReveal();
});

/* ---------- Scroll reveal ---------- */
function initScrollReveal() {
  if (!window.IntersectionObserver) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
}

/* ---------- Announcement ticker ---------- */
const TICKER_MSGS = [
  '<strong>Free delivery</strong> on orders above Rs 5,000 &nbsp;·&nbsp; All 77 districts of Nepal',
  'Inclusive sizing &nbsp;<strong>S&nbsp;to&nbsp;4XL</strong>&nbsp; — designed for every body',
  'Pay with &nbsp;<strong>eSewa · Khalti · Bank Transfer · Cash on Delivery</strong>',
  '<strong>Discreet packaging</strong> on every order — your privacy, always',
];

function initAnnouncement() {
  const bar = document.querySelector(".announcement-bar");
  if (!bar) return;
  let current = 0;
  bar.innerHTML = `<div class="ticker-wrapper">${TICKER_MSGS.map(
    (msg, i) => `<span class="ticker-msg${i === 0 ? " active" : ""}">${msg}</span>`
  ).join("")}</div>`;
  setInterval(() => {
    const msgs = bar.querySelectorAll(".ticker-msg");
    msgs[current].classList.remove("active");
    current = (current + 1) % msgs.length;
    msgs[current].classList.add("active");
  }, 3800);
}

/* ---------- Search modal ---------- */
function initSearchModal() {
  if (document.getElementById("searchModal")) return;
  const modal = document.createElement("div");
  modal.id = "searchModal";
  modal.className = "search-modal";
  modal.innerHTML = `
    <div class="search-modal-box">
      <div class="search-modal-head">
        <h4>Search products</h4>
        <button class="btn-icon" id="searchModalClose" aria-label="Close">${ICONS.close}</button>
      </div>
      <input type="search" class="search-modal-input" id="searchModalInput"
        placeholder="Search bras, night suits, honeymoon sets…" autocomplete="off" />
      <div class="search-chips">
        <a href="/shop?category=bras" class="search-chip">Bras</a>
        <a href="/shop?category=panties" class="search-chip">Panties</a>
        <a href="/shop?category=plus-size" class="search-chip">Plus Size</a>
        <a href="/shop?category=night-suits" class="search-chip">Night Suits</a>
        <a href="/shop?category=honeymoon" class="search-chip">Honeymoon Sets</a>
        <a href="/shop?category=slippers" class="search-chip">Slippers</a>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById("searchModalClose").addEventListener("click", closeSearchModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeSearchModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSearchModal(); });
  document.getElementById("searchModalInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const q = e.target.value.trim();
      if (q) window.location.href = `/shop?search=${encodeURIComponent(q)}`;
    }
  });
}

function openSearchModal() {
  initSearchModal();
  document.getElementById("searchModal").classList.add("open");
  setTimeout(() => document.getElementById("searchModalInput")?.focus(), 80);
}

function closeSearchModal() {
  document.getElementById("searchModal")?.classList.remove("open");
}

/* ---------- Size guide modal ---------- */
const SIZE_GUIDE_DATA = {
  bras: [
    ["Band", "Under Bust (cm)", "Cup A (cm)", "Cup B (cm)", "Cup C (cm)", "Cup D (cm)"],
    ["32", "68–72", "81–83", "83–85", "85–87", "87–89"],
    ["34", "73–77", "86–88", "88–91", "91–93", "93–96"],
    ["36", "78–82", "91–94", "94–97", "97–99", "99–102"],
    ["38", "83–87", "97–99", "99–102", "102–104", "104–107"],
    ["40", "88–92", "102–104", "104–107", "107–110", "110–113"],
  ],
  clothing: [
    ["Size", "Bust (cm)", "Waist (cm)", "Hips (cm)"],
    ["S", "80–85", "64–68", "88–92"],
    ["M", "86–90", "69–73", "93–97"],
    ["L", "91–96", "74–78", "98–102"],
    ["XL", "97–102", "79–84", "103–108"],
    ["2XL", "103–108", "85–90", "109–114"],
    ["3XL", "109–114", "91–96", "115–120"],
    ["4XL", "115–122", "97–104", "121–128"],
  ],
};

function renderSizeTable(rows) {
  const [header, ...body] = rows;
  return `<table class="size-table">
    <thead><tr>${header.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${body.map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
  </table>`;
}

function initSizeGuideModal() {
  if (document.getElementById("sizeGuideModal")) return;
  const modal = document.createElement("div");
  modal.id = "sizeGuideModal";
  modal.className = "size-guide-modal";
  modal.innerHTML = `
    <div class="size-guide-box">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px;">
        <div>
          <p class="eyebrow">Fit Guide</p>
          <h3>Size Guide</h3>
        </div>
        <button class="btn-icon" id="sizeGuideClose" aria-label="Close">${ICONS.close}</button>
      </div>
      <p style="font-size:0.88rem;color:var(--muted);margin-bottom:4px;">
        All measurements in centimetres. If between sizes, size up for comfort.
      </p>
      <div class="sg-tabs">
        <button class="sg-tab active" data-tab="bras">Bras &amp; Plus Size</button>
        <button class="sg-tab" data-tab="clothing">Clothing &amp; Nightwear</button>
      </div>
      <div class="sg-panel active" data-panel="bras">
        ${renderSizeTable(SIZE_GUIDE_DATA.bras)}
        <p class="size-guide-note">
          <strong>Band:</strong> measure around your ribcage directly below your bust.
          <strong>Cup:</strong> measure around the fullest part of your bust, then subtract the band measurement.
        </p>
      </div>
      <div class="sg-panel" data-panel="clothing">
        ${renderSizeTable(SIZE_GUIDE_DATA.clothing)}
        <p class="size-guide-note">
          <strong>Bust:</strong> fullest part of your chest. <strong>Waist:</strong> natural waistline.
          <strong>Hips:</strong> fullest part of your hips.
        </p>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById("sizeGuideClose").addEventListener("click", closeSizeGuide);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeSizeGuide(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSizeGuide(); });
  modal.querySelectorAll(".sg-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      modal.querySelectorAll(".sg-tab").forEach((t) => t.classList.remove("active"));
      modal.querySelectorAll(".sg-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      modal.querySelector(`[data-panel="${tab.dataset.tab}"]`).classList.add("active");
    });
  });
}

function openSizeGuide() {
  initSizeGuideModal();
  document.getElementById("sizeGuideModal").classList.add("open");
}

function closeSizeGuide() {
  document.getElementById("sizeGuideModal")?.classList.remove("open");
}
