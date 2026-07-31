// --- BOOKVERSE WISHLIST PAGE LOGIC ---

document.addEventListener("DOMContentLoaded", () => {
  const wishlistGrid = document.getElementById("wishlist-grid");
  if (!wishlistGrid) return; // Exit if not on the wishlist page

  // Renders wishlist items
  function renderWishlist() {
    const wishlist = loadWishlist();

    // Check if wishlist is empty
    if (wishlist.length === 0) {
      wishlistGrid.innerHTML = `
        <div class="wishlist-empty" style="grid-column: 1 / -1; text-align: center; padding: 64px 20px;">
          <svg viewBox="0 0 200 200" width="120" height="120" style="margin: 0 auto 20px; display: block;" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="90" fill="var(--bg-color)" stroke="var(--border-color)" stroke-width="2"/>
            <path d="M100 135 L65 100 A25 25 0 0 1 100 65 A25 25 0 0 1 135 100 Z" fill="none" stroke="var(--primary-color)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="80" y1="90" x2="120" y2="90" stroke="var(--text-light)" stroke-width="3" stroke-linecap="round"/>
            <line x1="75" y1="105" x2="125" y2="105" stroke="var(--text-light)" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <h3 style="font-size: 1.5rem; margin-bottom: 8px;">Your Wishlist is Empty</h3>
          <p style="color: var(--text-secondary); margin-top: 8px; margin-bottom: 24px;">Save items to view them here later.</p>
          <a href="books.html" class="btn-primary">Explore Books</a>
        </div>
      `;
      return;
    }

    let itemsHTML = "";

    // Loop through wishlist items and build book cards
    for (const bookId of wishlist) {
      const book = getBookById(bookId);
      if (!book) continue;

      let stockClass = "badge-instock";
      let stockText = "In Stock";
      if (book.stock === 0) {
        stockClass = "badge-outstock";
        stockText = "Out of Stock";
      } else if (book.stock <= 5) {
        stockClass = "badge-lowstock";
        stockText = "Only " + book.stock + " Left";
      }

      const starString = getStarsHTML(book.rating);

      itemsHTML += `
        <div class="book-card" data-id="${book.id}">
          <button class="card-wishlist-btn active" onclick="toggleWishlist(${book.id}, this)" title="Remove from Wishlist">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
          
          <div class="card-cover-wrapper">
            <img src="${book.image}" alt="${book.title}" class="card-cover">
            <span class="card-badge ${stockClass}">${stockText}</span>
          </div>

          <div class="card-meta">${book.category} • ${book.genre}</div>
          <h3 class="card-title" title="${book.title}"><a href="book-details.html?id=${book.id}">${book.title}</a></h3>
          <p class="card-author">by ${book.author}</p>
          
          <div class="card-rating-wrap">
            <span class="stars">${starString}</span>
            <span class="rating-val">${book.rating}</span>
            <span class="rating-count">(${book.reviews})</span>
          </div>

          <div class="card-footer">
            <span class="card-price">₹${book.price}</span>
            <div style="display: flex; gap: 8px;">
              <button class="btn-outline" onclick="moveToCart(${book.id})" style="padding: 8px 12px; font-size: 0.8rem;" ${book.stock === 0 ? "disabled" : ""}>
                Move to Cart 🛒
              </button>
            </div>
          </div>
        </div>
      `;
    }

    wishlistGrid.innerHTML = itemsHTML;
  }

  // Moves item from wishlist to cart
  function moveToCart(bookId) {
    const book = getBookById(bookId);
    if (!book) return;

    if (book.stock === 0) {
      showToast("Sorry, this book is out of stock!", "danger");
      return;
    }

    // Add to cart silently
    addToCart(bookId, 1, false);

    // Remove from wishlist
    let wishlist = loadWishlist();
    wishlist = wishlist.filter(id => id !== bookId);
    saveWishlist(wishlist);

    showToast(`"${book.title}" moved to Cart!`);

    // Re-render
    renderWishlist();
  }

  window.moveToCart = moveToCart;

  // Re-render if updated elsewhere
  window.addEventListener("wishlistUpdated", () => {
    renderWishlist();
  });

  // Run initial render
  renderWishlist();
});
