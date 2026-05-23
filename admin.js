/**
 * ADMIN.JS - Admin dashboard for inventory management
 *
 * Lets the admin update item prices and stock quantities.
 * Changes are saved to localStorage via shared.js so that
 * user.html reflects them the next time it loads.
 *
 * Depends on: shared.js (must be loaded before this file)
 */


/* ─────────────────────────────────────────────────────
   INIT
   Read the username from the URL (?user=rabbit) and start the page.
───────────────────────────────────────────────────── */


const username = getUserFromURL();

if (username) {
  // Show the admin's username in the nav bar
  document.getElementById("sessionLabel").textContent = username;

  // Build the inventory management grid
  renderAdminGrid();
}


/* ─────────────────────────────────────────────────────
   RENDER
   Builds one card per item with editable price and
   quantity fields, plus a Save button.
───────────────────────────────────────────────────── */
function renderAdminGrid() {
  const items = getItems();
  const grid = document.getElementById("adminGrid");

  grid.innerHTML = items.map(function(item) {
    return `
      <div class="admin-card" id="ac-${item.id}">
        <div class="admin-card-img">
          <img src="${item.img}" alt="${item.name}" loading="lazy">
          <span class="item-badge">${item.badge}</span>
        </div>
        <div class="admin-card-body">
          <h3 class="admin-item-name">${item.name}</h3>

          <div class="admin-fields">
            <div class="admin-field">
              <label for="price-${item.id}">Price ($)</label>
              <input
                type="number"
                id="price-${item.id}"
                value="${item.price}"
                min="0"
                step="50"
              >
            </div>
            <div class="admin-field">
              <label for="qty-${item.id}">Quantity</label>
              <input
                type="number"
                id="qty-${item.id}"
                value="${item.quantity}"
                min="0"
              >
            </div>
          </div>

          <div class="admin-status-row">
            <span class="stock-pill">
              Stock: <strong id="stockDisplay-${item.id}">${item.quantity}</strong>
            </span>
          </div>

          <div class="admin-actions">
            <button class="btn-save" onclick="saveItem('${item.id}')">
              <i class="bi bi-floppy"></i> Save
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}


/* ─────────────────────────────────────────────────────
   SAVE ITEM
   Reads the price and quantity inputs for a given item,
   validates them, updates the item in the shared store,
   and persists to localStorage via saveItems().
───────────────────────────────────────────────────── */
function saveItem(itemId) {
  const items = getItems();
  const item = items.find(function(i) { return i.id === itemId; });

  if (!item) {
    showToast("❌ Item not found.");
    return;
  }

  // Read input values
  const priceInput    = document.getElementById("price-" + itemId);
  const quantityInput = document.getElementById("qty-" + itemId);
  const newPrice      = parseInt(priceInput.value, 10);
  const newQuantity   = parseInt(quantityInput.value, 10);

  // Validate — both fields must be non-negative numbers
  if (isNaN(newPrice) || newPrice < 0) {
    showToast("❌ Enter a valid price.");
    return;
  }
  if (isNaN(newQuantity) || newQuantity < 0) {
    showToast("❌ Enter a valid quantity.");
    return;
  }

  // Apply changes
  item.price    = newPrice;
  item.quantity = newQuantity;

  // saveItems() writes to memory AND localStorage so user.html sees the update
  saveItems(items);

  // Update the stock display badge on the card without re-rendering
  document.getElementById("stockDisplay-" + itemId).textContent = newQuantity;

  showToast("✅ " + item.name + " saved!");
}


/* ─────────────────────────────────────────────────────
   TOAST NOTIFICATION
   Shows a brief message at the bottom of the screen.
───────────────────────────────────────────────────── */
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  // Hide after 2 seconds
  setTimeout(function() {
    toast.classList.remove("show");
  }, 2000);
}
