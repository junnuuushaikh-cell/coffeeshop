/* =========================
   CONFIG
========================= */

const CART_KEY = "brewBloomCart";
const WHATSAPP_NUMBER = "919226460424";
const UPI_ID = "9226460424@fam"; // Yahan apna real UPI ID daalo
const UPI_NAME = "BREW & BLOOM SAEED";

/* =========================
   CART STORAGE HELPERS
========================= */

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
  updateFloatingCartBar();
}

function updateCartBadge() {
  const cart = getCart();
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-badge").forEach((badge) => {
    badge.textContent = totalCount;
  });
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

/* =========================
   ADD TO CART BUTTONS
========================= */

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-to-cart-btn");
  if (!btn) return;

  e.preventDefault();
  e.stopPropagation();

  const item = {
    id: btn.dataset.id,
    name: btn.dataset.name,
    price: Number(btn.dataset.price),
    category: btn.dataset.category || "Signature",
    image: btn.dataset.image || "",
    qty: 1,
  };

  const cart = getCart();
  const existing = cart.find((c) => c.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push(item);
  }

  saveCart(cart);
  showToast(`${item.name} added to cart`);
});

/* =========================
   FLOATING CART BAR
========================= */

function updateFloatingCartBar() {
  const page = window.location.pathname.toLowerCase();
  if (page.includes("cart.html") || page.includes("order.html")) return;

  let bar = document.getElementById("floatingCartBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "floatingCartBar";
    bar.className = "floating-cart-bar";
    bar.innerHTML = `
      <div class="fcb-info">
        <strong id="fcbCount">0 Items</strong>
        <span id="fcbTotal">₹0</span>
      </div>
      <a href="cart.html" class="btn btn-gold btn-sm">VIEW CART →</a>
    `;
    document.body.appendChild(bar);
  }

  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (count > 0) {
    document.getElementById("fcbCount").textContent = `${count} ${count === 1 ? "Item" : "Items"} in Cart`;
    document.getElementById("fcbTotal").textContent = `Subtotal: ₹${subtotal}`;
    bar.classList.add("show");
  } else {
    bar.classList.remove("show");
  }
}

/* =========================
   CART PAGE RENDERING
========================= */

function renderCartPage() {
  const container = document.getElementById("cartItemsContainer");
  const emptyBox = document.getElementById("cartEmpty");
  const layoutBox = document.getElementById("cartLayout");
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    if (emptyBox) emptyBox.style.display = "block";
    if (layoutBox) layoutBox.style.display = "none";
    return;
  }

  if (emptyBox) emptyBox.style.display = "none";
  if (layoutBox) layoutBox.style.display = "grid";

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-row">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">${item.category} · ₹${item.price} each</div>
        </div>
        <div class="qty-box">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
        <div class="cart-row-total">₹${item.price * item.qty}</div>
        <button class="remove-btn" aria-label="Remove item" onclick="removeItem('${item.id}')">×</button>
      </div>
    `
    )
    .join("");

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const subEl = document.getElementById("cartSubtotal");
  const taxEl = document.getElementById("cartTax");
  const totalEl = document.getElementById("cartTotal");

  if (subEl) subEl.textContent = `₹${subtotal}`;
  if (taxEl) taxEl.textContent = `₹${tax}`;
  if (totalEl) totalEl.textContent = `₹${total}`;
}

window.changeQty = function (id, delta) {
  let cart = getCart();
  const target = cart.find((item) => item.id === id);
  if (!target) return;

  target.qty += delta;
  if (target.qty <= 0) {
    cart = cart.filter((item) => item.id !== id);
  }
  saveCart(cart);
  renderCartPage();
};

window.removeItem = function (id) {
  const cart = getCart().filter((item) => item.id !== id);
  saveCart(cart);
  renderCartPage();
  showToast("Item removed from cart");
};

/* =========================
   DYNAMIC UPI QR GENERATOR
========================= */

function updateUpiQr() {
  const qrBox = document.getElementById("upiQrBox");
  const qrImg = document.getElementById("upiQrImg");
  const amtText = document.getElementById("upiAmountText");
  const payLink = document.getElementById("upiPayLink");
  const paymentMode = document.getElementById("paymentMode");
  if (!qrBox || !qrImg || !paymentMode) return;

  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal + Math.round(subtotal * 0.05);

  if (paymentMode.value === "UPI / QR" && total > 0) {
    const upiUri = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${total}&cu=INR`;
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUri)}`;
    amtText.textContent = `₹${total}`;
    payLink.href = upiUri;
    qrBox.style.display = "block";
  } else {
    qrBox.style.display = "none";
  }
}

const paymentSelect = document.getElementById("paymentMode");
if (paymentSelect) {
  paymentSelect.addEventListener("change", updateUpiQr);
}

/* =========================
   ORDER PAGE RENDERING & SUBMIT
========================= */

function renderOrderPage() {
  const summaryList = document.getElementById("orderSummaryItems");
  if (!summaryList) return;

  const cart = getCart();

  if (cart.length === 0) {
    summaryList.innerHTML = `<p style="color:var(--muted);font-size:13px;margin-bottom:16px;">Your cart is empty. Add items from the Menu first.</p>`;
    document.getElementById("orderSubtotal").textContent = "₹0";
    document.getElementById("orderTax").textContent = "₹0";
    document.getElementById("orderTotal").textContent = "₹0";
    updateUpiQr();
    return;
  }

  summaryList.innerHTML = cart
    .map(
      (item) => `
      <div class="summary-line">
        <span>${item.name} × ${item.qty}</span>
        <span>₹${item.price * item.qty}</span>
      </div>
    `
    )
    .join("");

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  document.getElementById("orderSubtotal").textContent = `₹${subtotal}`;
  document.getElementById("orderTax").textContent = `₹${tax}`;
  document.getElementById("orderTotal").textContent = `₹${total}`;
  updateUpiQr();
}

const orderForm = document.getElementById("orderForm");
if (orderForm) {
  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cart = getCart();
    if (cart.length === 0) {
      showToast("Pehle menu se koi item cart me add karo!");
      return;
    }

    const customerName = document.getElementById("custName").value.trim();
    const customerPhone = document.getElementById("custPhone").value.trim();
    const orderType = document.getElementById("orderType").value;
    const paymentMode = document.getElementById("paymentMode").value;
    const customerAddress = document.getElementById("custAddress").value.trim() || "Not provided";
    const customerNotes = document.getElementById("custNotes").value.trim() || "None";
    const orderId = "BB-" + Math.floor(100000 + Math.random() * 900000);

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + tax;

    const itemsText = cart
      .map((item, idx) => `${idx + 1}. ${item.name} × ${item.qty} = ₹${item.price * item.qty}`)
      .join("\n");

    const message =
      `*NEW ORDER — BREW & BLOOM SAEED*\n` +
      `Order ID: ${orderId}\n\n` +
      `*Customer Details:*\n` +
      `Name: ${customerName}\n` +
      `Phone: ${customerPhone}\n` +
      `Order Type: ${orderType}\n` +
      `Payment: ${paymentMode}\n` +
      `Address/Table: ${customerAddress}\n` +
      `Notes: ${customerNotes}\n\n` +
      `*Order Items:*\n` +
      `${itemsText}\n\n` +
      `Subtotal: ₹${subtotal}\n` +
      `GST (5%): ₹${tax}\n` +
      `*Grand Total: ₹${total}*`;

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, "_blank");

    document.getElementById("orderLayout").style.display = "none";
    const successBox = document.getElementById("orderSuccess");
    document.getElementById("orderIdText").textContent = orderId;
    document.getElementById("orderCustomerText").textContent =
      `Thank you, ${customerName}! Your ${orderType} order details have been sent to WhatsApp.`;
    successBox.classList.add("show");

    saveCart([]);
  });
}

/* =========================
   INIT ON PAGE LOAD
========================= */

updateCartBadge();
updateFloatingCartBar();
renderCartPage();
renderOrderPage();
