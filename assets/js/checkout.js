// --- BOOKVERSE SECURE CHECKOUT PAGE ENGINE ---

document.addEventListener("DOMContentLoaded", () => {
  const checkoutItemsContainer = document.getElementById("checkout-items-container");
  if (!checkoutItemsContainer) return; // Exit if not on checkout page

  const checkoutSubtotalEl = document.getElementById("checkout-subtotal");
  const checkoutShippingEl = document.getElementById("checkout-shipping");
  const checkoutTotalEl = document.getElementById("checkout-total");
  const checkoutForm = document.getElementById("checkout-form");
  const successModalOverlay = document.getElementById("success-modal-overlay");
  const orderIdEl = document.getElementById("success-order-id");
  const deliveryDateEl = document.getElementById("success-delivery-date");
  const successCloseBtn = document.getElementById("success-close-btn");

  // Renders the order summary list in the sidebar panel
  function renderOrderSummary() {
    const cart = loadCart();

    // Check if cart is empty
    if (cart.length === 0) {
      checkoutItemsContainer.innerHTML = `<p style="color: var(--text-light); text-align: center;">No items in cart.</p>`;
      if (checkoutSubtotalEl) checkoutSubtotalEl.textContent = "₹0";
      if (checkoutShippingEl) checkoutShippingEl.textContent = "₹0";
      if (checkoutTotalEl) checkoutTotalEl.textContent = "₹0";
      return;
    }

    let subtotal = 0;
    let itemsHTML = "";

    // Loop through cart items and calculate totals
    for (const item of cart) {
      const book = getBookById(item.id);
      if (!book) continue;

      const itemTotal = book.price * item.quantity;
      subtotal += itemTotal;

      itemsHTML += `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${book.image}" alt="${book.title}" style="width: 40px; height: 56px; object-fit: cover; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
            <div>
              <span style="font-weight: 600; font-size: 0.95rem; display: block;">${book.title}</span>
              <span style="color: var(--text-light); font-size: 0.85rem; display: block;">Qty: ${item.quantity}</span>
            </div>
          </div>
          <span style="font-weight: 500;">₹${itemTotal}</span>
        </div>
      `;
    }

    checkoutItemsContainer.innerHTML = itemsHTML;

    const shipping = subtotal >= 500 ? 0 : 40;
    const total = subtotal + shipping;

    if (checkoutSubtotalEl) checkoutSubtotalEl.textContent = "₹" + subtotal;
    if (checkoutShippingEl) checkoutShippingEl.textContent = shipping === 0 ? "FREE" : "₹" + shipping;
    if (checkoutTotalEl) checkoutTotalEl.textContent = "₹" + total;
  }

  // Handle Cash-on-Delivery vs. Online card selector UI highlights
  const paymentCards = document.querySelectorAll(".payment-option-card");
  paymentCards.forEach(card => {
    card.addEventListener("click", () => {
      const radio = card.querySelector("input[type='radio']");
      if (radio) {
        radio.checked = true;
      }
      
      // Update toggle class
      paymentCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
    });
  });

  // Billing address validation and order placement handler
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const cart = loadCart();
      if (cart.length === 0) {
        showToast("Your cart is empty! Add books before placing an order.", "danger");
        return;
      }

      // Read form inputs
      const firstName = document.getElementById("first-name").value.trim();
      const lastName = document.getElementById("last-name").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const address = document.getElementById("address").value.trim();
      const city = document.getElementById("city").value.trim();
      const stateVal = document.getElementById("state").value;
      const zip = document.getElementById("zip").value.trim();

      // Check required fields
      if (!firstName || !lastName || !email || !phone || !address || !city || !stateVal || !zip) {
        showToast("Please fill in all the required shipping fields.", "danger");
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showToast("Please enter a valid email address.", "danger");
        return;
      }

      // Validate phone number format (10 digits)
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(phone)) {
        showToast("Please enter a valid 10-digit phone number.", "danger");
        return;
      }

      // Validate postal zip code format (6 digits)
      const zipRegex = /^\d{6}$/;
      if (!zipRegex.test(zip)) {
        showToast("Please enter a valid 6-digit postal ZIP code.", "danger");
        return;
      }

      // Generate random order reference code
      const orderRefId = "BV-" + Math.floor(10000000 + Math.random() * 90000000);
      
      // Calculate estimated delivery: current date + 3 days
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 3);
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      const dateString = deliveryDate.toLocaleDateString("en-US", options);

      // Populate data inside modal
      if (orderIdEl) orderIdEl.textContent = orderRefId;
      if (deliveryDateEl) deliveryDateEl.textContent = dateString;

      // Empty shopping cart and update badges
      saveCart([]);

      // Open Success popup overlay
      if (successModalOverlay) {
        successModalOverlay.classList.add("active");
      }
    });
  }

  // Handle Success modal dismissal redirect
  if (successCloseBtn) {
    successCloseBtn.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  // Initial order summary compile
  renderOrderSummary();
});
