//Connect the JavaScript functions to the HTML interface

import { loadStore } from "./data.js";

import { getProducts, getProductById } from "./services/product.js";

import { getCart, saveCart, getCartTotal } from "./services/cart.js";

// Load saved data
loadStore();

// Test Products
console.log("Products:", getProducts());
console.log("Notebook:", getProductById(10));

// Test Cart
console.log("Cart:", getCart(1));
console.log("Cart Total:", getCartTotal(1));
