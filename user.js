/**
 * USER.JS - User-facing shop interface
 *
 * Renders the shop grid, handles add-to-cart / remove-from-cart,
 * and manages the cart modal. Item data (prices, quantities) comes
 * from shared.js which reads localStorage — so any changes the admin
 * saved will be reflected here automatically on page load.
 *
 * Depends on: shared.js (must be loaded before this file)
 */


/* ─────────────────────────────────────────────────────
   INIT
   Read the username from the URL (?user=rabbit) and start the page.
───────────────────────────────────────────────────── */


const username = getUserFromURL();

if (username) {
  // Greet the user in the nav bar
  document.getElementById("sessionLabel").textContent = "Welcome, " + username;

  // Start the page
  init();
}


/* ─────────────────────────────────────────────────────
   INIT
   Sets up the shop and attaches event listeners once.
───────────────────────────────────────────────────── */
function init() {
  renderShop();
  updateCartCount();

  // Close cart modal when clicking the X button
  document.getElementById("modalClose").addEventListener("click", closeCart);

  // Close cart modal when clicking outside the modal box
  document.getElementById("cartModal").addEventListener("click", function(event) {
    if (event.target === event.currentTarget) {
      closeCart();
    }
  });

  // Use event delegation on the shop grid so we only attach one listener
  // regardless of how many product cards are rendered
  document.getElementById("shop").addEventListener("click", handleShopClick);
}


/* ─────────────────────────────────────────────────────
   RENDER SHOP
   Builds a product card for each item. Cards show the
   current price and quantity from shared.js (which
   reflects whatever the admin last saved).
───────────────────────────────────────────────────── */
function renderShop() {
  const items = getItems();
  const cart  = getCart();
  const shop  = document.getElementById("shop");

  shop.innerHTML = items.map(function(item) {
    // Check how many of this item the user already has in their cart
    const cartEntry = cart.find(function(c) { return c.id === item.id; });
    const cartQty   = cartEntry ? cartEntry.qty : 0;
    const soldOut   = item.quantity <= 0;

    return `
      <div class="item${soldOut ? " sold-out" : ""}" id="card-${item.id}">
        <div class="item-img-wrap">
          <img src="${item.img}" alt="${item.name}" loading="lazy">
          <span class="item-badge">${item.badge}</span>
          ${soldOut ? '<div class="sold-overlay">SOLD OUT</div>' : ""}
        </div>
        <div class="details">
          <h3>${item.name}</h3>
          <p>${item.desc}</p>

          <div class="stock-row">
            <span class="stock-label${soldOut ? " out" : ""}">
              ${soldOut
                ? "✕ Out of stock"
                : `<i class="bi bi-boxes"></i> ${item.quantity} left`
              }
            </span>
            ${cartQty > 0 ? `<span class="in-cart-tag">${cartQty} in cart</span>` : ""}
          </div>

          <div class="price-row">
            <div class="price-display">
              <span class="price-label">Price</span>
              <span class="price-value" id="price-${item.id}">${formatPrice(item.price)}</span>
            </div>
          </div>

          <div class="cart-controls">
            <button
              class="btn-cart-minus"
              data-action="minus"
              data-id="${item.id}"
              ${cartQty <= 0 ? "disabled" : ""}
            >
              <i class="bi bi-dash-lg"></i>
            </button>
            <span class="cart-qty-num">${cartQty}</span>
            <button
              class="btn-cart-add"
              data-action="add"
              data-id="${item.id}"
              ${soldOut ? "disabled" : ""}
            >
              <i class="bi bi-plus-lg"></i> Add to Cart
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}


/* ─────────────────────────────────────────────────────
   SHOP CLICK HANDLER (event delegation)
   A single listener on the shop grid catches clicks from
   all product cards and routes them to the right function.
───────────────────────────────────────────────────── */
function handleShopClick(event) {
  // Find the closest button with a data-action attribute
  const addButton    = event.target.closest(".btn-cart-add");
  const removeButton = event.target.closest(".btn-cart-minus");

  if (addButton)    changeCart(addButton.dataset.id, +1);
  if (removeButton) changeCart(removeButton.dataset.id, -1);
}


/* ─────────────────────────────────────────────────────
   CART MANAGEMENT
   delta = +1 to add one unit, -1 to remove one unit.
   Respects stock limits — can't add more than available.
───────────────────────────────────────────────────── */
function changeCart(itemId, delta) {
  const items = getItems();
  const item  = items.find(function(i) { return i.id === itemId; });

  if (!item || item.quantity <= 0) return;

  let cart  = getCart();
  let entry = cart.find(function(c) { return c.id === itemId; });

  if (delta > 0) {
    // Adding to cart
    if (!entry) {
      // First time adding this item — create a cart entry
      entry = { id: item.id, qty: 0, name: item.name, img: item.img };
      cart.push(entry);
    }
    // Don't allow more in cart than what's in stock
    entry.qty = Math.min(entry.qty + 1, item.quantity);

  } else {
    // Removing from cart
    if (!entry || entry.qty <= 0) return;
    entry.qty--;

    // Clean up the entry when qty hits zero
    if (entry.qty === 0) {
      cart = cart.filter(function(c) { return c.id !== itemId; });
    }
  }

  saveCart(cart);
  updateCartCount();

  // Re-render the shop so the in-cart badge and button states update
  renderShop();
}


/* ─────────────────────────────────────────────────────
   CART COUNT (nav bar badge)
───────────────────────────────────────────────────── */
function updateCartCount() {
  const cartTotal  = getCart().reduce(function(sum, entry) { return sum + entry.qty; }, 0);
  const orderCount = getOrders().length;

  document.getElementById("cartCount").textContent = cartTotal + orderCount;
}


/* ─────────────────────────────────────────────────────
   CART MODAL
───────────────────────────────────────────────────── */
function openCart() {
  const cart   = getCart();
  const orders = getOrders();
  const items  = getItems();
  let html = "";

  if (cart.length === 0 && orders.length === 0) {
    html = '<p class="empty-msg">Your cart is empty.</p>';

  } else {
    // Active cart items
    if (cart.length > 0) {
      html += '<p class="cart-section-title">In Cart</p>';
      html += cart.map(function(cartEntry) {
        const item  = items.find(function(i) { return i.id === cartEntry.id; });
        const price = item ? item.price : 0;

        return `
          <div class="cart-row">
            <img src="${cartEntry.img}" alt="${cartEntry.name}">
            <div class="cart-row-info">
              <strong>${cartEntry.name}</strong>
              <span>Qty: ${cartEntry.qty} &nbsp;·&nbsp; ${formatPrice(price)} each</span>
              <span class="total-price">Total: ${formatPrice(price * cartEntry.qty)}</span>
            </div>
          </div>
        `;
      }).join("");
    }

    // Completed orders
    if (orders.length > 0) {
      html += '<p class="cart-section-title purchased-title">✅ Purchased & Received</p>';
      html += orders.map(function(order) {
        return `
          <div class="cart-row purchased">
            <img src="${order.img}" alt="${order.name}">
            <div class="cart-row-info">
              <strong>${order.name}</strong>
              <span>Qty: ${order.qty} &nbsp;·&nbsp; ${formatPrice(order.price)} each</span>
              <span class="received-tag">Received</span>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  document.getElementById("cartBody").innerHTML = html;
  document.getElementById("cartModal").classList.add("open");
}

function closeCart() {
  document.getElementById("cartModal").classList.remove("open");
}

