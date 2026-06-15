/* ==========================================================================
   LIORA — Checkout page logic
   Renders the order summary from the cart, validates the shipping form,
   and places the order via the API.
   ========================================================================== */

function checkoutItemHTML(item) {
  const metaParts = [];
  if (item.size) metaParts.push(`Size: ${item.size}`);
  if (item.color) metaParts.push(`Color: ${item.color}`);
  metaParts.push(`Qty: ${item.qty}`);

  return `
  <div class="checkout-item">
    <img src="${productImageUrl(item.image)}" alt="${item.name}" />
    <div>
      <p class="checkout-item-name">${item.name}</p>
      <p class="checkout-item-meta">${metaParts.join(" • ")}</p>
    </div>
    <span class="checkout-item-price">${formatPrice(item.price * item.qty)}</span>
  </div>`;
}

function updateCheckoutSummary() {
  const cart = getCart();
  const subtotal = cartSubtotal();
  const areaSelect = document.getElementById("deliveryArea");
  const area = areaSelect ? areaSelect.value : "kathmandu-valley";
  const deliveryFee = estimateDeliveryFee(area, subtotal);
  const total = subtotal + deliveryFee;

  const itemsEl = document.getElementById("checkoutItems");
  if (itemsEl) itemsEl.innerHTML = cart.map((item) => checkoutItemHTML(item)).join("");

  const subtotalEl = document.getElementById("summarySubtotal");
  const deliveryEl = document.getElementById("summaryDelivery");
  const totalEl = document.getElementById("summaryTotal");
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (deliveryEl) deliveryEl.textContent = deliveryFee === 0 ? "Free" : formatPrice(deliveryFee);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

function wirePaymentOptions() {
  const options = document.querySelectorAll("#paymentOptions .payment-option");
  options.forEach((opt) => {
    opt.addEventListener("click", () => {
      options.forEach((o) => o.classList.remove("active"));
      opt.classList.add("active");
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });
}

function setFieldInvalid(field, invalid) {
  if (!field) return;
  const wrapper = field.closest(".form-field");
  if (!wrapper) return;
  wrapper.classList.toggle("invalid", invalid);
}

function validateCheckoutForm(form) {
  let valid = true;

  const required = [
    { el: form.querySelector("#custName"), check: (v) => v.trim().length > 0 },
    { el: form.querySelector("#custPhone"), check: (v) => v.trim().length >= 7 },
    { el: form.querySelector("#custAddress"), check: (v) => v.trim().length > 0 },
    { el: form.querySelector("#custCity"), check: (v) => v.trim().length > 0 },
  ];

  required.forEach(({ el, check }) => {
    const ok = check(el.value || "");
    setFieldInvalid(el, !ok);
    if (!ok) valid = false;
  });

  return valid;
}

async function handleCheckoutSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const btn = document.getElementById("placeOrderBtn");

  if (!validateCheckoutForm(form)) {
    showToast("Please fill in all required fields.");
    return;
  }

  const cart = getCart();
  if (!cart.length) {
    showToast("Your cart is empty.");
    return;
  }

  const paymentMethod = form.querySelector('input[name="paymentMethod"]:checked').value;
  const deliveryArea = form.querySelector("#deliveryArea").value;

  const payload = {
    customer: {
      name: form.querySelector("#custName").value.trim(),
      phone: form.querySelector("#custPhone").value.trim(),
      email: form.querySelector("#custEmail").value.trim(),
      address: form.querySelector("#custAddress").value.trim(),
      city: form.querySelector("#custCity").value.trim(),
      area: form.querySelector("#custArea").value.trim(),
      notes: form.querySelector("#custNotes").value.trim(),
    },
    items: cart.map((item) => ({
      productId: item.productId,
      qty: item.qty,
      size: item.size,
      color: item.color,
    })),
    paymentMethod,
    deliveryArea,
  };

  btn.disabled = true;
  btn.textContent = "Placing Order...";

  try {
    const order = await LioraAPI.placeOrder(payload);
    clearCart();
    window.location.href = `/order-success.html?order=${encodeURIComponent(order.orderNumber)}`;
  } catch (err) {
    showToast(err.message || "Something went wrong. Please try again.");
    btn.disabled = false;
    btn.textContent = "Place Order";
  }
}

function initCheckout() {
  const cart = getCart();
  const content = document.getElementById("checkoutContent");
  const layout = document.getElementById("checkoutLayout");

  if (!cart.length) {
    if (layout) layout.style.display = "none";
    if (content) {
      const notice = document.createElement("div");
      notice.className = "cart-empty";
      notice.innerHTML = `
        <div class="curve-frame">${ICONS.cart}</div>
        <h3>Your cart is empty</h3>
        <p style="margin-bottom: 24px;">Add a few items to your cart before checking out.</p>
        <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>`;
      content.prepend(notice);
    }
    return;
  }

  updateCheckoutSummary();
  wirePaymentOptions();

  const areaSelect = document.getElementById("deliveryArea");
  if (areaSelect) areaSelect.addEventListener("change", updateCheckoutSummary);

  const form = document.getElementById("checkoutForm");
  if (form) form.addEventListener("submit", handleCheckoutSubmit);
}

document.addEventListener("DOMContentLoaded", initCheckout);
