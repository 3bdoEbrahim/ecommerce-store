//Connect the JavaScript functions to the HTML interface

import { loadStore } from "./data.js";

import { getProducts, getProductById } from "./services/product.js";

import { getCart, saveCart, getCartTotal } from "./services/cart.js";

// Load saved data
loadStore();
