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
  { href: "/shop.html", label: "Shop", key: "shop" },
  { href: "/about.html", label: "About", key: "about" },
  { href: "/contact.html", label: "Contact", key: "contact" },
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
      <a href="/cart.html" class="btn-icon cart-link" aria-label="Cart">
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
      <a href="/cart.html">Cart</a>
    </div>
  </div>`;
}

function footerHTML() {
  const year = new Date().getFullYear();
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
          <a href="#" aria-label="Facebook">${ICONS.facebook}</a>
          <a href="#" aria-label="Instagram">${ICONS.instagram}</a>
          <a href="#" aria-label="TikTok">${ICONS.tiktok}</a>
        </div>
      </div>
      <div class="footer-col">
        <h4>Shop</h4>
        <ul>
          <li><a href="/shop.html?category=bras">Bras</a></li>
          <li><a href="/shop.html?category=panties">Panties</a></li>
          <li><a href="/shop.html?category=plus-size">Plus Size</a></li>
          <li><a href="/shop.html?category=night-suits">Night Suits</a></li>
          <li><a href="/shop.html?category=honeymoon">Honeymoon Sets</a></li>
          <li><a href="/shop.html?category=slippers">Slippers</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Customer Care</h4>
        <ul>
          <li><a href="/about.html">About Liora</a></li>
          <li><a href="/contact.html">Contact Us</a></li>
          <li><a href="/shop.html">Shop All</a></li>
          <li><a href="/cart.html">Your Cart</a></li>
          <li><a href="/contact.html#track">Track Order</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Get In Touch</h4>
        <address>
          Kathmandu, Nepal<br/>
          +977 98XXXXXXXX<br/>
          hello@liora.com.np<br/>
          Sun–Fri, 10am – 6pm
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

/**
 * Render the shared header + footer into #site-header / #site-footer.
 * Call this once on each page, passing the active nav key.
 */
function renderChrome(active) {
  const headerEl = document.getElementById("site-header");
  const footerEl = document.getElementById("site-footer");
  if (headerEl) headerEl.innerHTML = headerHTML(active);
  if (footerEl) footerEl.innerHTML = footerHTML();
  initMobileNav();
  updateCartBadge();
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

function productCardHTML(product) {
  const { id, name, category, price, originalPrice, images, badge, rating, reviews } = product;
  let badgeClass = "";
  if (badge === "New") badgeClass = "badge-new";
  else if (badge === "Plus Size Friendly") badgeClass = "badge-plus";

  return `
  <div class="product-card">
    <div class="product-thumb">
      <a href="/product.html?id=${id}">
        <img src="${productImageUrl(images && images[0])}" alt="${name}" loading="lazy" />
      </a>
      ${badge ? `<span class="product-badge ${badgeClass}">${badge}</span>` : ""}
      <div class="product-quick-add">
        <button class="btn btn-primary btn-sm quick-add-btn" data-id="${id}">Quick Add</button>
      </div>
    </div>
    <div class="product-info">
      <p class="product-category">${categoryLabel(category)}</p>
      <h3><a href="/product.html?id=${id}">${name}</a></h3>
      <div class="product-price">
        <span class="price">${formatPrice(price)}</span>
        ${originalPrice ? `<span class="price-old">${formatPrice(originalPrice)}</span>` : ""}
      </div>
      ${renderStars(rating, reviews)}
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
}

document.addEventListener("DOMContentLoaded", () => {
  const active = document.body.dataset.page || "";
  renderChrome(active);
});
