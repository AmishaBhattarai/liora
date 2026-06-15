/* ==========================================================================
   LIORA — Cart page logic
   Renders cart items from localStorage, wires quantity steppers and
   removal, and shows a live order summary with delivery fee estimate.
   ========================================================================== */

const CART_DELIVERY_AREA_KEY = "liora_delivery_area";

function getDeliveryArea() {
  return localStorage.getItem(CART_DELIVERY_AREA_KEY) || "kathmandu-valley";
}

function setDeliveryArea(area) {
  localStorage.setItem(CART_DELIVERY_AREA_KEY, area);
}

function emptyCartHTML() {
  return `
  <div class="cart-empty">
    <div class="curve-frame">${ICONS.cart}</div>
    <h3>Your cart is empty</h3>
    <p style="margin-bottom: 24px;">Looks like you haven't added anything yet. Explore the collection to find your perfect fit.</p>
    <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>
  </div>`;
}

function cartRowHTML(item, index) {
  const metaParts = [];
  if (item.size) metaParts.push(`Size: ${item.size}`);
  if (item.color) metaParts.push(`Color: ${item.color}`);

  return `
  <div class="cart-row" data-index="${index}">
    <img src="${productImageUrl(item.image)}" alt="${item.name}" />
    <div>
      <p class="cart-item-name"><a href="/product.html?id=${item.productId}">${item.name}</a></p>
      <p class="cart-item-meta">${metaParts.join(" • ")}</p>
    </div>
    <span class="cart-item-price">${formatPrice(item.price)}</span>
    <div class="qty-stepper">
      <button type="button" class="qty-minus" aria-label="Decrease quantity">${ICONS.minus}</button>
      <span>${item.qty}</span>
      <button type="button" class="qty-plus" aria-label="Increase quantity">${ICONS.plus}</button>
    </div>
    <button type="button" class="cart-remove" aria-label="Remove item">${ICONS.trash}</button>
  </div>`;
}

function cartSummaryHTML(cart) {
  const subtotal = cartSubtotal();
  const area = getDeliveryArea();
  const deliveryFee = estimateDeliveryFee(area, subtotal);
  const total = subtotal + deliveryFee;

  return `
  <div class="cart-summary">
    <h3>Order Summary</h3>

    <div class="form-field">
      <label>Delivery Area</label>
      <select id="deliveryAreaSelect">
        <option value="kathmandu-valley" ${area === "kathmandu-valley" ? "selected" : ""}>Kathmandu Valley</option>
        <option value="outside-valley" ${area === "outside-valley" ? "selected" : ""}>Outside Valley</option>
      </select>
    </div>

    <div class="summary-row">
      <span>Subtotal</span>
      <span>${formatPrice(subtotal)}</span>
    </div>
    <div class="summary-row">
      <span>Delivery Fee</span>
      <span>${deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</span>
    </div>
    <div class="summary-row total">
      <span>Estimated Total</span>
      <span>${formatPrice(total)}</span>
    </div>

    <p class="summary-note">${
      subtotal >= FREE_DELIVERY_THRESHOLD
        ? "🎉 You've unlocked free delivery!"
        : `Add ${formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.`
    }</p>

    <a href="/checkout.html" class="btn btn-primary" style="width:100%; text-align:center; display:block;">Proceed to Checkout</a>
  </div>`;
}

function renderCartPage() {
  const container = document.getElementById("cartContent");
  if (!container) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = emptyCartHTML();
    return;
  }

  container.innerHTML = `
  <div class="cart-layout">
    <div class="cart-table">
      ${cart.map((item, i) => cartRowHTML(item, i)).join("")}
    </div>
    ${cartSummaryHTML(cart)}
  </div>`;

  wireCartEvents();
}

function wireCartEvents() {
  document.querySelectorAll(".cart-row").forEach((row) => {
    const index = Number(row.dataset.index);

    row.querySelector(".qty-minus").addEventListener("click", () => {
      const cart = getCart();
      const item = cart[index];
      if (!item) return;
      if (item.qty <= 1) return;
      updateCartItemQty(index, item.qty - 1);
      renderCartPage();
    });

    row.querySelector(".qty-plus").addEventListener("click", () => {
      const cart = getCart();
      const item = cart[index];
      if (!item) return;
      const max = item.stock && item.stock > 0 ? item.stock : 99;
      updateCartItemQty(index, Math.min(max, item.qty + 1));
      renderCartPage();
    });

    row.querySelector(".cart-remove").addEventListener("click", () => {
      removeCartItem(index);
      renderCartPage();
    });
  });

  const areaSelect = document.getElementById("deliveryAreaSelect");
  if (areaSelect) {
    areaSelect.addEventListener("change", () => {
      setDeliveryArea(areaSelect.value);
      renderCartPage();
    });
  }
}

document.addEventListener("DOMContentLoaded", renderCartPage);
