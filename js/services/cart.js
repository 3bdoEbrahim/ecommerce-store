//Cart operations and calculations

// Cart Services

import { store, saveStore } from "../data.js";

import { getProductById } from "./product.js";

// Get Cart by customer ID
export function getCart(customerId) {
  return store.carts.find(function (cart) {
    return cart.customerId === customerId;
  });
}

// Save Cart
export function saveCart(cart) {
  // Find the Cart for this customer
  let existingCart = getCart(cart.customerId);

  // If Cart already exists, update it
  if (existingCart !== undefined) {
    existingCart.lines = cart.lines;
  } else {
    // If Cart does not exist, add a new one
    store.carts.push(cart);
  }

  // Save updated Store
  saveStore();
}

// Get Cart Total
export function getCartTotal(customerId) {
  // Get customer's Cart
  let cart = getCart(customerId);

  // If customer has no Cart
  if (cart === undefined) {
    return 0;
  }

  // Start total from zero
  let total = 0;

  // Loop through Cart items
  cart.lines.forEach(function (line) {
    // Find product details
    let product = getProductById(line.productId);

    // Check if product exists
    if (product !== undefined) {
      total = total + product.price * line.quantity;
    }
  });

  return total;
}
