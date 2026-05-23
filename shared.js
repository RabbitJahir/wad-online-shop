/**
 * SHARED.JS - Core utilities used by every page
 *
 * No session system — the username is passed via URL parameter (?user=rabbit)
 * when logging in, and each page reads it directly from the URL.
 *
 * Item data is persisted in localStorage so admin changes are visible
 * to users when they load their page.
 */


/* ─────────────────────────────────────────────────────
   DEFAULT ITEM CATALOGUE
   Used on first visit before the admin has saved anything.
───────────────────────────────────────────────────── */
const DEFAULT_ITEMS = [
  {
    id: "one",
    name: "Crown of the Blood God",
    price: 1000,
    desc: "On sale by the Technodad — the secondary crown of the Blood God, used by himself.",
    img: "technoblade-crown.jpeg",
    badge: "Authenticated Relic",
    quantity: 10,
  },
  {
    id: "two",
    name: "Cape of the Blood God",
    price: 1000,
    desc: "The cape that swung the Blood God to his greatest victory. One of a kind.",
    img: "technoblade-cape.png",
    badge: "Battle-Worn",
    quantity: 5,
  },
  {
    id: "three",
    name: "Sword of Legends",
    price: 1000,
    desc: "Forged in the fires of the Dream SMP. The blade that carved history.",
    img: "technoblade-crown.jpeg",
    badge: "Limited Edition",
    quantity: 3,
  },
  {
    id: "four",
    name: "Potato of Power",
    price: 1000,
    desc: "The sacred potato. Millions harvested so this one could ascend to glory.",
    img: "technoblade-crown.jpeg",
    badge: "Ultra Rare",
    quantity: 1,
  },
];


/* ─────────────────────────────────────────────────────
   IN-MEMORY STORE
───────────────────────────────────────────────────── */
const _store = {
  items: null,
  cart: [],
  orders: [],
};


/* ─────────────────────────────────────────────────────
   URL HELPERS
   The username is passed in the URL as ?user=rabbit
   so we never need a session object at all.
───────────────────────────────────────────────────── */

// Returns the ?user= value from the current URL, or null if missing
function getUserFromURL() {
  return new URLSearchParams(window.location.search).get("user");
}

// Redirect back to login, preserving no state
function logout() {
  window.location.href = "index.html";
}


/* ─────────────────────────────────────────────────────
   ITEMS
   getItems() loads from localStorage first so admin
   changes are visible to users on their next page load.
   saveItems() writes to both memory and localStorage.
───────────────────────────────────────────────────── */
function getItems() {
  if (_store.items) {
    return _store.items;
  }

  const savedItems = localStorage.getItem("technoShop_items");
  if (savedItems) {
    _store.items = JSON.parse(savedItems);
  } else {
    // First visit — clone defaults so we never mutate the original object
    _store.items = JSON.parse(JSON.stringify(DEFAULT_ITEMS));
  }

  return _store.items;
}

function saveItems(items) {
  _store.items = items;
  localStorage.setItem("technoShop_items", JSON.stringify(items));
}


/* ─────────────────────────────────────────────────────
   CART
───────────────────────────────────────────────────── */
function getCart() {
  return _store.cart;
}

function saveCart(cart) {
  _store.cart = cart;
}

function getOrders() {
  return _store.orders;
}

function saveOrders(orders) {
  _store.orders = orders;
}


/* ─────────────────────────────────────────────────────
   FORMATTING
───────────────────────────────────────────────────── */
function formatPrice(price) {
  return "$" + Number(price).toLocaleString("en-US");
}
