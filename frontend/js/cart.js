/* ==========================================================================
   LIORA — Cart
   localStorage-backed cart shared across all pages.

   Cart item shape:
   { productId, name, price, image, size, color, qty, stock }
   ========================================================================== */

const CART_KEY = "liora_cart";

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
  window.dispatchEvent(new CustomEvent("liora:cart-updated", { detail: { cart } }));
}

/**
 * Add an item to the cart. Items are merged when productId + size + color match.
 */
function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(
    (i) => i.productId === item.productId && i.size === item.size && i.color === item.color
  );
  if (existing) {
    existing.qty += item.qty || 1;
  } else {
    cart.push({ ...item, qty: item.qty || 1 });
  }
  saveCart(cart);
  return cart;
}

function updateCartItemQty(index, qty) {
  const cart = getCart();
  if (!cart[index]) return cart;
  cart[index].qty = Math.max(1, qty);
  saveCart(cart);
  return cart;
}

function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  return cart;
}

function clearCart() {
  saveCart([]);
}

function cartCount() {
  return getCart().reduce((sum, i) => sum + (i.qty || 0), 0);
}

function cartSubtotal() {
  return getCart().reduce((sum, i) => sum + (i.price || 0) * (i.qty || 0), 0);
}

const FREE_DELIVERY_THRESHOLD = 5000;
const DELIVERY_FEES = {
  "kathmandu-valley": 100,
  "outside-valley": 150,
};

function estimateDeliveryFee(area, subtotal) {
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_FEES[area] != null ? DELIVERY_FEES[area] : DELIVERY_FEES["outside-valley"];
}

/**
 * Update every `.cart-count` badge on the page to reflect the current cart size.
 */
function updateCartBadge() {
  const count = cartCount();
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
    el.style.display = count > 0 ? "flex" : "none";
  });
}

document.addEventListener("DOMContentLoaded", updateCartBadge);
