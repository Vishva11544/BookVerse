// --- BOOKVERSE BOOKS CATALOG ENGINE ---

// Filter state criteria
let filterSearch = "";
let filterCategories = [];
let filterGenres = [];
let filterRatings = [];
let filterMaxPrice = 500;
let sortBy = "default";

document.addEventListener("DOMContentLoaded", () => {
  const booksGrid = document.getElementById("books-grid");
  if (!booksGrid) return; // Exit if not on the Browse Books page

  // DOM elements
  const searchInput = document.getElementById("search-input");
  const priceRange = document.getElementById("price-range");
  const priceValue = document.getElementById("price-value");
  const sortSelect = document.getElementById("sort-select");
  const clearFiltersBtn = document.getElementById("clear-filters");

  // Read URL query parameters (for homepage category/search redirects)
  const urlParams = new URLSearchParams(window.location.search);
  const initialCategory = urlParams.get("category");
  const initialGenre = urlParams.get("genre");
  const initialSearch = urlParams.get("search");

  // Load URL queries into filter state
  if (initialSearch) {
    filterSearch = initialSearch.trim().toLowerCase();
    if (searchInput) searchInput.value = initialSearch;
  }
  if (initialCategory) {
    filterCategories.push(initialCategory);
    const cb = document.querySelector(`.category-filter[value="${initialCategory}"]`);
    if (cb) cb.checked = true;
  }
  if (initialGenre) {
    filterGenres.push(initialGenre);
    const cb = document.querySelector(`.genre-filter[value="${initialGenre}"]`);
    if (cb) cb.checked = true;
  }

  // --- EVENT ATTACHMENTS ---

  // Search input handler
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      filterSearch = e.target.value.trim().toLowerCase();
      updateCatalog();
    });
  }

  // Category checkbox filters
  const categoryCheckboxes = document.querySelectorAll(".category-filter");
  categoryCheckboxes.forEach(cb => {
    cb.addEventListener("change", (e) => {
      const val = e.target.value;
      if (e.target.checked) {
        filterCategories.push(val);
      } else {
        filterCategories = filterCategories.filter(item => item !== val);
      }
      updateCatalog();
    });
  });

  // Genre checkbox filters
  const genreCheckboxes = document.querySelectorAll(".genre-filter");
  genreCheckboxes.forEach(cb => {
    cb.addEventListener("change", (e) => {
      const val = e.target.value;
      if (e.target.checked) {
        filterGenres.push(val);
      } else {
        filterGenres = filterGenres.filter(item => item !== val);
      }
      updateCatalog();
    });
  });

  // Rating checkbox filters
  const ratingCheckboxes = document.querySelectorAll(".rating-filter");
  ratingCheckboxes.forEach(cb => {
    cb.addEventListener("change", (e) => {
      const val = parseFloat(e.target.value);
      if (e.target.checked) {
        filterRatings.push(val);
      } else {
        filterRatings = filterRatings.filter(item => item !== val);
      }
      updateCatalog();
    });
  });

  // Price range slider filter
  if (priceRange) {
    priceRange.addEventListener("input", (e) => {
      const val = parseInt(e.target.value);
      filterMaxPrice = val;
      if (priceValue) {
        priceValue.textContent = "₹" + val;
      }
      updateCatalog();
    });
  }

  // Sort select dropdown handler
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      sortBy = e.target.value;
      updateCatalog();
    });
  }

  // Reset all filters button
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", (e) => {
      e.preventDefault();
      
      // Reset filter criteria
      filterSearch = "";
      filterCategories = [];
      filterGenres = [];
      filterRatings = [];
      filterMaxPrice = 500;
      sortBy = "default";

      // Reset DOM elements
      if (searchInput) searchInput.value = "";
      if (priceRange) {
        priceRange.value = 500;
        if (priceValue) priceValue.textContent = "₹500";
      }
      
      // Reset checkboxes
      const checkboxes = document.querySelectorAll(".category-filter, .genre-filter, .rating-filter");
      checkboxes.forEach(cb => {
        cb.checked = false;
      });

      // Reset sort select
      if (sortSelect) {
        sortSelect.value = "default";
        sortSelect.dispatchEvent(new Event("change"));
      }

      updateCatalog();
    });
  }

  // Sync wishlist bookmarks if changed elsewhere
  window.addEventListener("wishlistUpdated", (e) => {
    const bookId = e.detail.bookId;
    const added = e.detail.added;
    const card = document.querySelector(`.book-card[data-id="${bookId}"]`);
    if (card) {
      const btn = card.querySelector(".card-wishlist-btn");
      if (btn) {
        btn.classList.toggle("active", added);
      }
    }
  });

  // Initial catalog draw
  updateCatalog();
});

// --- CORE FUNCTIONALITIES ---

// Central updates dispatcher
function updateCatalog() {
  let list = filterBooks(books);
  list = sortBooks(list, sortBy);
  renderBooks(list);
}

// Filters books database based on criteria
function filterBooks(bookList) {
  let results = [];

  for (const book of bookList) {
    // Search text filter
    let matchesSearch = true;
    if (filterSearch !== "") {
      matchesSearch = book.title.toLowerCase().indexOf(filterSearch) > -1 ||
                      book.author.toLowerCase().indexOf(filterSearch) > -1 ||
                      book.genre.toLowerCase().indexOf(filterSearch) > -1;
    }

    // Category filter
    let matchesCategory = true;
    if (filterCategories.length > 0) {
      matchesCategory = filterCategories.indexOf(book.category) > -1;
    }

    // Genre filter
    let matchesGenre = true;
    if (filterGenres.length > 0) {
      matchesGenre = filterGenres.indexOf(book.genre) > -1;
    }

    // Rating filter
    let matchesRating = true;
    if (filterRatings.length > 0) {
      matchesRating = false;
      for (const minRate of filterRatings) {
        if (book.rating >= minRate) {
          matchesRating = true;
          break;
        }
      }
    }

    // Price filter
    let matchesPrice = book.price <= filterMaxPrice;

    // Add to results if all match
    if (matchesSearch && matchesCategory && matchesGenre && matchesRating && matchesPrice) {
      results.push(book);
    }
  }

  return results;
}

// Sorts list based on sort value
function sortBooks(bookList, sortCriteria) {
  let sorted = [...bookList];

  if (sortCriteria === "price-low") {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortCriteria === "price-high") {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sortCriteria === "rating") {
    sorted.sort((a, b) => b.rating - a.rating);
  } else if (sortCriteria === "name-az") {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  }

  return sorted;
}

// Renders the books list into grid area
function renderBooks(bookList) {
  const booksGrid = document.getElementById("books-grid");
  const resultsCount = document.getElementById("results-count");
  if (!booksGrid) return;

  // Update results count text
  if (resultsCount) {
    resultsCount.textContent = "Showing " + bookList.length + " books";
  }

  // Handle empty state
  if (bookList.length === 0) {
    booksGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">🔍</div>
        <h3>No Books Found</h3>
        <p style="color: var(--text-secondary); margin-top: 8px;">Try modifying your search criteria or clearing filters.</p>
      </div>
    `;
    return;
  }

  const wishlist = loadWishlist();
  let cardsHTML = "";

  for (const book of bookList) {
    // Determine Stock tag details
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
    const isWishlisted = wishlist.indexOf(book.id) > -1 ? "active" : "";

    cardsHTML += `
      <div class="book-card" data-id="${book.id}">
        <button class="card-wishlist-btn ${isWishlisted}" onclick="toggleWishlist(${book.id}, this)" title="Add to Wishlist">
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
            <a href="book-details.html?id=${book.id}" class="btn-outline" style="padding: 8px 12px; font-size: 0.8rem;" title="View Details">
              View
            </a>
            <button class="card-action-btn" onclick="addToCart(${book.id})" ${book.stock === 0 ? "disabled" : ""}>
              Add 🛒
            </button>
          </div>
        </div>
      </div>
    `;
  }

  booksGrid.innerHTML = cardsHTML;
}
