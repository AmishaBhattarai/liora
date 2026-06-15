/* ==========================================================================
   LIORA — Homepage logic
   Populates the USP band, category grid and bestseller grid, and wires
   the newsletter signup form.
   ========================================================================== */

function renderUSPBand() {
  const el = document.getElementById("uspBand");
  if (!el) return;

  const items = [
    {
      icon: ICONS.truck,
      title: "Free Delivery",
      text: "On orders above Rs 5,000 anywhere in Nepal",
    },
    {
      icon: ICONS.shield,
      title: "Discreet Packaging",
      text: "All orders shipped in plain, unmarked packaging",
    },
    {
      icon: ICONS.heart,
      title: "Inclusive Sizing",
      text: "Thoughtfully fitted from S to 4XL, plus-size friendly",
    },
    {
      icon: ICONS.check,
      title: "Easy Returns",
      text: "Hassle-free exchanges within 7 days of delivery",
    },
  ];

  el.innerHTML = items
    .map(
      (item) => `
    <div class="usp-item">
      <span class="usp-icon">${item.icon}</span>
      <h4>${item.title}</h4>
      <p>${item.text}</p>
    </div>`
    )
    .join("");
}

async function renderCategories() {
  const el = document.getElementById("categoryGrid");
  if (!el) return;

  try {
    const categories = await LioraAPI.getCategories();
    el.innerHTML = categories
      .map(
        (cat) => `
      <a class="category-card" href="/shop?category=${cat.slug}">
        <div class="curve-frame">
          <img src="${productImageUrl(cat.image)}" alt="${cat.name}" loading="lazy" />
        </div>
        <h3>${cat.name}</h3>
        <p class="cat-tagline">${cat.tagline || ""}</p>
        <span class="cat-count">${cat.count} ${cat.count === 1 ? "Style" : "Styles"}</span>
      </a>`
      )
      .join("");
    el.classList.add("visible");
  } catch (err) {
    el.innerHTML = `<p class="muted">Unable to load categories right now.</p>`;
    el.classList.add("visible");
  }
}

async function renderBestsellers() {
  const el = document.getElementById("bestsellerGrid");
  if (!el) return;

  try {
    let products = await LioraAPI.getProducts({ badge: "Bestseller" });
    if (!products.length) {
      products = await LioraAPI.getProducts({ sort: "rating" });
    }
    products = products.slice(0, 8);

    el.innerHTML = products.map((p) => productCardHTML(p)).join("");
    el.classList.add("visible");
    wireQuickAddButtons(el, products);
  } catch (err) {
    el.innerHTML = `<p class="muted">Unable to load products right now.</p>`;
    el.classList.add("visible");
  }
}

async function renderNewArrivals() {
  const el = document.getElementById("newArrivalsGrid");
  if (!el) return;

  try {
    let products = await LioraAPI.getProducts({ badge: "New" });
    products = products.slice(0, 4);
    if (!products.length) {
      document.getElementById("newArrivalsSection")?.remove();
      return;
    }
    el.innerHTML = products.map((p) => productCardHTML(p)).join("");
    el.classList.add("visible");
    wireQuickAddButtons(el, products);
  } catch {
    document.getElementById("newArrivalsSection")?.remove();
  }
}

function initNewsletterForm() {
  const form = document.getElementById("newsletterForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input[type='email']");
    if (input && input.value.trim()) {
      showToast("Thanks for subscribing! Watch your inbox for 10% off.");
      form.reset();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderUSPBand();
  renderCategories();
  renderBestsellers();
  renderNewArrivals();
  initNewsletterForm();
});
