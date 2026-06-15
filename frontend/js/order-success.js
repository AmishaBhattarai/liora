/* ==========================================================================
   LIORA — Order success page logic
   Looks up the placed order by ?order= and renders a confirmation summary.
   ========================================================================== */

const PAYMENT_LABELS = {
  cod: "Cash on Delivery",
  esewa: "eSewa",
  khalti: "Khalti",
  bank: "Bank Transfer",
};

function orderItemRowHTML(item) {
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
    <span class="checkout-item-price">${formatPrice(item.lineTotal)}</span>
  </div>`;
}

function renderOrderSuccess(order) {
  const card = document.getElementById("successCard");

  const deliveryAreaLabel = order.deliveryArea === "kathmandu-valley" ? "Kathmandu Valley" : "Outside Valley";

  card.innerHTML = `
    <div class="success-icon">${ICONS.check}</div>
    <h2>Order Placed Successfully!</h2>
    <p>Thank you, ${order.customer.name}! We've received your order and will contact you shortly at <strong>${order.customer.phone}</strong> to confirm delivery.</p>

    <div class="order-number-box">${order.orderNumber}</div>

    <div class="order-summary-list">
      ${order.items.map((item) => orderItemRowHTML(item)).join("")}

      <div class="summary-row">
        <span>Subtotal</span>
        <span>${formatPrice(order.subtotal)}</span>
      </div>
      <div class="summary-row">
        <span>Delivery Fee</span>
        <span>${order.deliveryFee === 0 ? "Free" : formatPrice(order.deliveryFee)}</span>
      </div>
      <div class="summary-row total">
        <span>Total</span>
        <span>${formatPrice(order.total)}</span>
      </div>

      <div class="summary-row">
        <span>Payment Method</span>
        <span>${PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</span>
      </div>
      <div class="summary-row">
        <span>Delivery Address</span>
        <span style="text-align:right;max-width:60%;">${order.customer.address}, ${order.customer.city} (${deliveryAreaLabel})</span>
      </div>
    </div>

    <div style="margin-top: 28px; display:flex; gap:14px; justify-content:center; flex-wrap:wrap;">
      <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>
      <a href="/contact.html#track" class="btn btn-outline">Track Your Order</a>
    </div>
  `;
}

function renderOrderNotFound() {
  const card = document.getElementById("successCard");
  card.innerHTML = `
    <div class="success-icon" style="background: var(--blush); color: #b14545;">${ICONS.close}</div>
    <h2>Order Not Found</h2>
    <p>We couldn't find an order matching that reference. If you just placed an order, please check your order number and try again, or contact us for help.</p>
    <div style="margin-top: 28px; display:flex; gap:14px; justify-content:center; flex-wrap:wrap;">
      <a href="/shop.html" class="btn btn-primary">Continue Shopping</a>
      <a href="/contact.html" class="btn btn-outline">Contact Us</a>
    </div>
  `;
}

async function initOrderSuccess() {
  const params = new URLSearchParams(window.location.search);
  const orderNumber = params.get("order");

  if (!orderNumber) {
    renderOrderNotFound();
    return;
  }

  try {
    const order = await LioraAPI.lookupOrder(orderNumber);
    renderOrderSuccess(order);
  } catch (err) {
    renderOrderNotFound();
  }
}

document.addEventListener("DOMContentLoaded", initOrderSuccess);
