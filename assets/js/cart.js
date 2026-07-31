// --- BOOKVERSE CART PAGE LOGIC ---

document.addEventListener("DOMContentLoaded", () => {
  const cartItemsContainer = document.getElementById("cart-items-container");
  if (!cartItemsContainer) return; // Exit if not on the cart page

  // Renders the cart listing and updates totals
  function renderCart() {
    const cart = loadCart();

    // Check if cart is empty
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="empty-state" style="text-align: center; padding: 64px 20px;">
          <svg viewBox="0 0 200 200" width="120" height="120" style="margin: 0 auto 20px; display: block;" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="90" fill="var(--bg-color)" stroke="var(--border-color)" stroke-width="2"/>
            <path d="M50 70 H70 L85 130 H140 L155 70" fill="none" stroke="var(--text-secondary)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="95" cy="155" r="10" fill="var(--text-light)"/>
            <circle cx="130" cy="155" r="10" fill="var(--text-light)"/>
            <path d="M90 60 L100 45 L110 60" fill="none" stroke="var(--primary-color)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="90" y="60" width="20" height="30" rx="3" fill="var(--card-bg)" stroke="var(--primary-color)" stroke-width="3"/>
          </svg>
          <h3>Your Cart is Empty</h3>
          <p style="color: var(--text-secondary); margin-top: 8px; margin-bottom: 24px;">Add some books to your cart to see them here.</p>
          <a href="books.html" class="btn-primary">Browse Books</a>
        </div>
      `;
      
      // Reset summary panels
      updateSummaryPanel(0);
      return;
    }

    let itemsHTML = `
      <div class="cart-table-header">
        <div>Book Details</div>
        <div>Price</div>
        <div style="text-align: center;">Quantity</div>
        <div style="text-align: right;">Subtotal</div>
        <div></div>
      </div>
    `;

    let subtotal = 0;

    // Loop through cart items and build HTML rows
    for (const item of cart) {
      const book = getBookById(item.id);
      if (!book) continue;

      const itemSubtotal = book.price * item.quantity;
      subtotal += itemSubtotal;

      itemsHTML += `
        <div class="cart-item">
          <div class="cart-item-book">
            <div class="cart-item-img-wrap">
              <img src="${book.image}" alt="${book.title}" class="cart-item-img">
            </div>
            <div>
              <h4 class="cart-item-name"><a href="book-details.html?id=${book.id}">${book.title}</a></h4>
              <p class="cart-item-author">by ${book.author}</p>
            </div>
          </div>
          
          <div class="cart-item-price">₹${book.price}</div>
          
          <div style="text-align: center;">
            <div class="details-qty" style="display: inline-flex; padding: 2px;">
              <button class="qty-dec-btn" onclick="updateCart(${book.id}, -1)">-</button>
              <input type="text" value="${item.quantity}" readonly>
              <button class="qty-inc-btn" onclick="updateCart(${book.id}, 1)">+</button>
            </div>
          </div>
          
          <div class="cart-item-subtotal" style="text-align: right;">₹${itemSubtotal}</div>
          
          <div style="text-align: right;">
            <button class="cart-item-remove" onclick="removeFromCart(${book.id})" title="Remove Item">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          </div>
        </div>
      `;
    }

    cartItemsContainer.innerHTML = itemsHTML;
    updateSummaryPanel(subtotal);
  }

  // Updates checkout summary panels
  function updateSummaryPanel(subtotal) {
    const cartSubtotalEl = document.getElementById("cart-subtotal");
    const cartShippingEl = document.getElementById("cart-shipping");
    const cartTotalEl = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("checkout-btn");

    if (subtotal === 0) {
      if (cartSubtotalEl) cartSubtotalEl.textContent = "₹0";
      if (cartShippingEl) cartShippingEl.textContent = "₹0";
      if (cartTotalEl) cartTotalEl.textContent = "₹0";
      if (checkoutBtn) {
        checkoutBtn.style.pointerEvents = "none";
        checkoutBtn.style.opacity = "0.5";
      }
      return;
    }

    if (checkoutBtn) {
      checkoutBtn.style.pointerEvents = "auto";
      checkoutBtn.style.opacity = "1";
    }

    const shipping = subtotal >= 500 ? 0 : 40;
    const total = subtotal + shipping;

    if (cartSubtotalEl) cartSubtotalEl.textContent = "₹" + subtotal;
    if (cartShippingEl) cartShippingEl.textContent = shipping === 0 ? "FREE" : "₹" + shipping;
    if (cartTotalEl) cartTotalEl.textContent = "₹" + total;
  }

  // Handle item quantity increments/decrements
  function updateCart(bookId, amount) {
    let cart = loadCart();
    let targetItem = null;

    for (const item of cart) {
      if (item.id === bookId) {
        targetItem = item;
        break;
      }
    }

    const book = getBookById(bookId);
    
    if (targetItem && book) {
      const newQty = targetItem.quantity + amount;
      
      if (newQty <= 0) {
        removeFromCart(bookId);
        return;
      }
      
      if (newQty > book.stock) {
        showToast("Cannot add more. Only " + book.stock + " items in stock.", "danger");
        return;
      }

      targetItem.quantity = newQty;
      saveCart(cart);
      renderCart();
    }
  }

  // Handle item deletion from cart
  function removeFromCart(bookId) {
    let cart = loadCart();
    const book = getBookById(bookId);
    
    // Filter out item
    cart = cart.filter(item => item.id !== bookId);
    
    saveCart(cart);
    renderCart();
    
    if (book) {
      showToast('"' + book.title + '" removed from Cart.', "success");
    }
  }

  // Expose handlers globally for template onclick calls
  window.updateCart = updateCart;
  window.removeFromCart = removeFromCart;

  // Run initial render
  renderCart();
});
