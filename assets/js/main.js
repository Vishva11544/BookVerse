// --- BOOKVERSE GLOBAL DATABASE & STATE MANAGEMENT ---

const sunIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const moonIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

// Initialize theme immediately to prevent flashing
function initTheme() {
  const savedTheme = localStorage.getItem("bookverse_theme") || 
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", savedTheme);
  return savedTheme;
}
initTheme();

function updateThemeToggleIcon(theme) {
  const iconContainer = document.getElementById("theme-toggle-icon");
  if (!iconContainer) return;
  iconContainer.innerHTML = theme === "dark" ? sunIconSVG : moonIconSVG;
}

// Hardcoded Books Catalog Database
const books = [
  {
    id: 1,
    title: "Ikigai",
    author: "Héctor García",
    genre: "Self-Help",
    category: "Non-Fiction",
    price: 299,
    rating: 4.6,
    reviews: 1420,
    image: "assets/images/books/ikigai.png",
    stock: 15,
    description: "The Japanese secret to a long and happy life. It guides you on how to find your ikigai (the reason for being) and live a fulfilled life.",
    publisher: "Penguin Books",
    pages: 208,
    language: "English"
  },
  {
    id: 2,
    title: "Atomic Habits",
    author: "James Clear",
    genre: "Self-Help",
    category: "Non-Fiction",
    price: 349,
    rating: 4.8,
    reviews: 2850,
    image: "assets/images/books/atomichabits.png",
    stock: 25,
    description: "An easy and proven way to build good habits and break bad ones. Learn the science of how tiny changes lead to remarkable results.",
    publisher: "Random House",
    pages: 320,
    language: "English"
  },
  {
    id: 3,
    title: "It Ends With Us",
    author: "Colleen Hoover",
    genre: "Romance",
    category: "Fiction",
    price: 399,
    rating: 4.4,
    reviews: 1890,
    image: "assets/images/books/endwithus.png",
    stock: 5,
    description: "A brave and heartbreaking novel that digs its claws into you and doesn't let go. A story about love, sacrifice, and survival.",
    publisher: "Atria Books",
    pages: 384,
    language: "English"
  },
  {
    id: 4,
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Fiction",
    category: "Fiction",
    price: 249,
    rating: 4.7,
    reviews: 3200,
    image: "assets/images/books/alchemist.jpg",
    stock: 8,
    description: "A magical story about Santiago, an Andalusian shepherd boy who yearns to travel in search of a worldly treasure.",
    publisher: "HarperOne",
    pages: 208,
    language: "English"
  },
  {
    id: 5,
    title: "Deep Work",
    author: "Cal Newport",
    genre: "Self-Help",
    category: "Non-Fiction",
    price: 280,
    rating: 4.5,
    reviews: 950,
    image: "assets/images/books/deepwork.jpg",
    stock: 12,
    description: "Rules for focused success in a distracted world. Deep work is the ability to focus without distraction on a cognitively demanding task.",
    publisher: "Grand Central Publishing",
    pages: 304,
    language: "English"
  },
  {
    id: 6,
    title: "Ugly Love",
    author: "Colleen Hoover",
    genre: "Romance",
    category: "Fiction",
    price: 320,
    rating: 4.3,
    reviews: 1120,
    image: "assets/images/books/uglylove.jpg",
    stock: 0,
    description: "When Tate Collins meets airline pilot Miles Archer, she doesn't think it's love at first sight. They only have one thing in common: mutual attraction.",
    publisher: "Atria Books",
    pages: 352,
    language: "English"
  },
  {
    id: 7,
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    genre: "Finance",
    category: "Non-Fiction",
    price: 299,
    rating: 4.7,
    reviews: 2410,
    image: "assets/images/books/richdad.jpg",
    stock: 18,
    description: "What the rich teach their kids about money that the poor and middle class do not! A masterpiece on financial literacy and wealth building.",
    publisher: "Plata Publishing",
    pages: 336,
    language: "English"
  },
  {
    id: 8,
    title: "The Psychology of Money",
    author: "Morgan Housel",
    genre: "Finance",
    category: "Non-Fiction",
    price: 310,
    rating: 4.8,
    reviews: 1980,
    image: "assets/images/books/psychology.jpg",
    stock: 3,
    description: "Doing well with money isn't necessarily about what you know. It's about how you behave. And behavior is hard to teach, even to really smart people.",
    publisher: "Harriman House",
    pages: 252,
    language: "English"
  }
];

// --- BOOK GETTER HELPER ---
function getBookById(bookId) {
  for (const item of books) {
    if (item.id === bookId) {
      return item;
    }
  }
  return null;
}

// --- LOCAL STORAGE HELPERS ---
function loadCart() {
  return JSON.parse(localStorage.getItem("bookverse_cart")) || [];
}

function saveCart(cartData) {
  localStorage.setItem("bookverse_cart", JSON.stringify(cartData));
  updateBadges();
}

function loadWishlist() {
  return JSON.parse(localStorage.getItem("bookverse_wishlist")) || [];
}

// Named save function
function saveWishlist(wishlistData) {
  localStorage.setItem("bookverse_wishlist", JSON.stringify(wishlistData));
  updateBadges();
}

function getStarsHTML(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.4 ? "½" : "";
  return "★".repeat(fullStars) + halfStar + "☆".repeat(5 - fullStars - (halfStar ? 1 : 0));
}

// --- CART & WISHLIST INTERACTIONS ---
function addToCart(bookId, quantity = 1, showNotify = true) {
  const book = getBookById(bookId);
  if (!book) return;
  
  if (book.stock === 0) {
    showToast("Sorry, this book is out of stock!", "danger");
    return;
  }

  let cart = loadCart();
  let existingItem = null;
  
  for (const item of cart) {
    if (item.id === bookId) {
      existingItem = item;
      break;
    }
  }

  if (existingItem) {
    if (existingItem.quantity + quantity > book.stock) {
      showToast("Cannot add more. Only " + book.stock + " items in stock.", "danger");
      return;
    }
    existingItem.quantity += quantity;
  } else {
    cart.push({ id: bookId, quantity: quantity });
  }

  saveCart(cart);
  if (showNotify) {
    showToast(`"${book.title}" added to Cart!`);
  }
}

function toggleWishlist(bookId, element = null) {
  let wishlist = loadWishlist();
  const book = getBookById(bookId);
  if (!book) return;

  const index = wishlist.indexOf(bookId);
  let added = false;

  if (index > -1) {
    wishlist.splice(index, 1);
    showToast(`"${book.title}" removed from Wishlist.`);
  } else {
    wishlist.push(bookId);
    showToast(`"${book.title}" added to Wishlist!`);
    added = true;
  }

  saveWishlist(wishlist);

  if (element) {
    element.classList.toggle("active", added);
  }

  window.dispatchEvent(new CustomEvent("wishlistUpdated", { detail: { bookId, added } }));
}

// --- DYNAMIC HEADER & FOOTER INJECTION ---
function renderHeader() {
  const headerContainer = document.getElementById("header-container");
  if (!headerContainer) return;

  const currentPath = window.location.pathname;
  const pageName = currentPath.substring(currentPath.lastIndexOf("/") + 1) || "index.html";

  headerContainer.innerHTML = `
    <header class="header-nav">
      <div class="container nav-container">
        <a href="index.html" class="logo-link">
          <span class="logo-icon">📚</span>
          <span>Book<span class="logo-highlight">Verse</span></span>
        </a>
        
        <ul class="nav-menu" id="navMenu">
          <li class="nav-item ${pageName === "index.html" ? "active" : ""}"><a href="index.html">Home</a></li>
          <li class="nav-item ${pageName === "books.html" ? "active" : ""}"><a href="books.html">Books</a></li>
          <li class="nav-item ${pageName === "about.html" ? "active" : ""}"><a href="about.html">About</a></li>
          <li class="nav-item ${pageName === "contact.html" ? "active" : ""}"><a href="contact.html">Contact</a></li>
        </ul>

        <div class="nav-actions">
          <a href="wishlist.html" class="btn-icon action-badge ${pageName === "wishlist.html" ? "active" : ""}" title="Wishlist">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            <span class="badge-count" id="wishlist-badge">0</span>
          </a>
          <a href="cart.html" class="btn-icon action-badge ${pageName === "cart.html" ? "active" : ""}" title="Cart">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            <span class="badge-count" id="cart-badge">0</span>
          </a>
          <button class="btn-icon" id="theme-toggle-btn" title="Toggle Theme">
            <span id="theme-toggle-icon" style="display: flex; align-items: center; justify-content: center;"></span>
          </button>
          <button class="btn mobile-menu-toggle" id="menuToggleBtn">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          </button>
        </div>
      </div>
    </header>
  `;

  const menuToggleBtn = document.getElementById("menuToggleBtn");
  const navMenu = document.getElementById("navMenu");
  if (menuToggleBtn && navMenu) {
    menuToggleBtn.addEventListener("click", () => {
      navMenu.classList.toggle("show");
    });
  }
}

function renderFooter() {
  const footerContainer = document.getElementById("footer-container");
  if (!footerContainer) return;

  footerContainer.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="logo-link" style="color: white;">
              <span class="logo-icon">📚</span>
              <span>Book<span class="logo-highlight">Verse</span></span>
            </a>
            <p>Your ultimate destination for discovering great books, managing reading wishlists, and purchasing your next favorite adventure.</p>
          </div>
          
          <div>
            <h4 class="footer-col-title">Quick Links</h4>
            <ul class="footer-links">
              <li><a href="index.html">Home</a></li>
              <li><a href="books.html">Browse Books</a></li>
              <li><a href="about.html">About Us</a></li>
              <li><a href="contact.html">Contact Us</a></li>
            </ul>
          </div>
          
          <div>
            <h4 class="footer-col-title">Customer Care</h4>
            <ul class="footer-links">
              <li><a href="cart.html">View Cart</a></li>
              <li><a href="wishlist.html">Wishlist</a></li>
              <li><a href="checkout.html">Checkout Page</a></li>
              <li><a href="#">FAQ & Support</a></li>
            </ul>
          </div>
          
          <div>
            <h4 class="footer-col-title">Store Info</h4>
            <ul class="footer-links" style="color: var(--text-light);">
              <li>📍 BookVerse Headquarters, Innovation Park, Knowledge City</li>
              <li>📞 +91 XXXXX XXXXX</li>
              <li>✉️ contact@bookverse-store.com</li>
              <li>🕒 Mon - Sat: 9:00 AM - 7:00 PM</li>
            </ul>
          </div>
        </div>
        
        <div class="footer-bottom">
          <p>&copy; 2025 BookVerse | Academic Project | Computer Science Engineering | All Rights Reserved.</p>
          <div style="display: flex; gap: 20px;">
            <a href="#" style="color: var(--text-light);">Privacy Policy</a>
            <a href="#" style="color: var(--text-light);">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}

// --- GLOBAL BADGES SYNC ---
function updateBadges() {
  const cart = loadCart();
  const wishlist = loadWishlist();

  const cartBadge = document.getElementById("cart-badge");
  const wishlistBadge = document.getElementById("wishlist-badge");

  let cartCount = 0;
  for (const item of cart) {
    cartCount += item.quantity;
  }
  const wishlistCount = wishlist.length;

  if (cartBadge) cartBadge.textContent = cartCount;
  if (wishlistBadge) wishlistBadge.textContent = wishlistCount;
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = "success") {
  const existingToast = document.querySelector(".toast-notification");
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement("div");
  toast.className = "toast-notification";
  
  const icon = type === "success" 
    ? `<span class="toast-icon-success">✓</span>` 
    : `<span style="color: var(--danger-color); font-weight: bold;">✕</span>`;

  toast.innerHTML = `
    ${icon}
    <span>${message}</span>
  `;

  document.body.appendChild(toast);

  toast.offsetHeight; // force reflow
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3000);
}

// Theme toggler function
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const nextTheme = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem("bookverse_theme", nextTheme);
  updateThemeToggleIcon(nextTheme);
  showToast(`${nextTheme.charAt(0).toUpperCase() + nextTheme.slice(1)} Mode activated!`);
}

// --- DOM READY BOOTSTRAP ---
document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  updateBadges();

  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  if (themeToggleBtn) {
    const currentTheme = document.documentElement.getAttribute("data-theme") || initTheme();
    updateThemeToggleIcon(currentTheme);
    themeToggleBtn.addEventListener("click", toggleTheme);
  }
});

// Expose elements on the window context for other scripts
window.books = books;
window.getBookById = getBookById;
window.loadCart = loadCart;
window.saveCart = saveCart;
window.loadWishlist = loadWishlist;
window.saveWishlist = saveWishlist;
window.getStarsHTML = getStarsHTML;
window.addToCart = addToCart;
window.toggleWishlist = toggleWishlist;
window.showToast = showToast;
window.updateBadges = updateBadges;
window.toggleTheme = toggleTheme;
