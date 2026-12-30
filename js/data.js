//Store, loadStore(), saveStore()

// 1. Main Store

export let store = {
  products: [],
  categories: [],
  accounts: [],
  credentials: [],
  orders: [],
  carts: [],
  wishlists: [],
};

// 2. Load Store from localStorage

export function loadStore() {
  // Get saved data from browser
  let savedData = localStorage.getItem("ecommerce_store_v1");

  // If no saved data exists, return the empty Store
  if (savedData === null) {
    return store;
  }

  // Convert JSON text into JavaScript object
  store = JSON.parse(savedData);

  // Support old saved data without credentials
  if (store.credentials === undefined) {
    store.credentials = [];
  }

  return store;
}

// 3. Save Store in localStorage

export function saveStore() {
  // Convert Store into JSON text
  let storeJSON = JSON.stringify(store);

  // Save Store in browser
  localStorage.setItem("ecommerce_store_v1", storeJSON);
}
