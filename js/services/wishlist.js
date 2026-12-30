//Add and remove wishlist products

// Wishlist Services

import { store, saveStore } from "../data.js";

import { getCurrentUser } from "./auth.js";

// Add product to Wishlist
export function addToWishlist(id) {
  // Get current logged-in user
  let currentUser = getCurrentUser();

  // Check if user is logged in
  if (currentUser === null) {
    return;
  }

  // Find user's Wishlist
  let wishlist = store.wishlists.find(function (item) {
    return item.customerId === currentUser.id;
  });

  // Create Wishlist if it does not exist
  if (wishlist === undefined) {
    wishlist = {
      customerId: currentUser.id,
      productIds: [],
    };

    store.wishlists.push(wishlist);
  }

  // Check if product already exists
  if (wishlist.productIds.includes(id)) {
    return;
  }

  // Add product ID
  wishlist.productIds.push(id);

  // Save changes
  saveStore();
}

// Remove product from Wishlist
export function removeFromWishlist(id) {
  // Get current logged-in user
  let currentUser = getCurrentUser();

  // Check if user is logged in
  if (currentUser === null) {
    return;
  }

  // Find user's Wishlist
  let wishlist = store.wishlists.find(function (item) {
    return item.customerId === currentUser.id;
  });

  // Check if Wishlist exists
  if (wishlist === undefined) {
    return;
  }

  // Find product position in Wishlist
  let productIndex = wishlist.productIds.indexOf(id);

  // Check if product exists
  if (productIndex === -1) {
    return;
  }

  // Remove product from Wishlist
  wishlist.productIds.splice(productIndex, 1);

  // Save changes
  saveStore();
}
