/* ==========================================================================
   LIORA — Contact page logic
   Handles the contact form (client-side confirmation only) and the
   order tracking lookup.
   ========================================================================== */

const STATUS_LABELS = {
  pending: "Pending Confirmation",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_COLORS = {
  pending: "var(--gold)",
  confirmed: "var(--sage)",
  shipped: "var(--navy)",
  delivered: "var(--sage)",
  cancelled: "#b14545",
};

function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    let valid = true;
    ["contactName", "contactEmail", "contactMessage"].forEach((id) => {
      const field = document.getElementById(id);
      const wrapper = field.closest(".form-field");
      const ok = field.value.trim().length > 0;
      wrapper.classList.toggle("invalid", !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      showToast("Please fill in all required fields.");
      return;
    }

    showToast("Thanks for reaching out! We'll get back to you soon.");
    form.reset();
  });
}

function renderTrackResult(order) {
  const result = document.getElementById("trackOrderResult");
  const statusLabel = STATUS_LABELS[order.status] || order.status;
  const statusColor = STATUS_COLORS[order.status] || "var(--navy)";

  result.innerHTML = `
    <div class="cart-summary" style="margin-top: 20px; position: static;">
      <div class="summary-row">
        <span>Order Number</span>
        <span><strong>${order.orderNumber}</strong></span>
      </div>
      <div class="summary-row">
        <span>Status</span>
        <span style="color:${statusColor}; font-weight:600;">${statusLabel}</span>
      </div>
      <div class="summary-row">
        <span>Placed On</span>
        <span>${new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
      </div>
      <div class="summary-row">
        <span>Items</span>
        <span>${order.items.reduce((sum, i) => sum + i.qty, 0)}</span>
      </div>
      <div class="summary-row total">
        <span>Total</span>
        <span>${formatPrice(order.total)}</span>
      </div>
    </div>`;
}

function renderTrackNotFound() {
  const result = document.getElementById("trackOrderResult");
  result.innerHTML = `<p class="muted" style="margin-top: 16px; text-align:center;">No order found with that number. Please double-check and try again, or contact us for help.</p>`;
}

function initTrackOrder() {
  const input = document.getElementById("trackOrderInput");
  const btn = document.getElementById("trackOrderBtn");
  if (!input || !btn) return;

  // If arriving via /contact.html#track?order=..., or just #track, focus the input
  if (window.location.hash === "#track") {
    input.focus();
  }

  async function track() {
    const value = input.value.trim();
    const result = document.getElementById("trackOrderResult");
    if (!value) {
      result.innerHTML = `<p class="muted" style="margin-top: 16px; text-align:center;">Please enter your order number.</p>`;
      return;
    }
    result.innerHTML = `<p class="muted" style="margin-top: 16px; text-align:center;">Searching...</p>`;
    try {
      const order = await LioraAPI.lookupOrder(value);
      renderTrackResult(order);
    } catch (err) {
      renderTrackNotFound();
    }
  }

  btn.addEventListener("click", track);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      track();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initContactForm();
  initTrackOrder();
});
