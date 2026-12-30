//Get products and product operations

// Product Services

import { store } from "../data.js";

// Get all products
export function getProducts() {
  return store.products;
}

// Get one product by its ID
export function getProductById(id) {
  return store.products.find(function (product) {
    return product.id === id;
  });
}
