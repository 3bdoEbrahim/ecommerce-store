import { store, loadStore, saveStore } from "./data.js";

import {
  getCurrentUser,
  register,
  login,
  logout,
  addAdmin,
  isLoggedIn,
  isAdmin,
  isCustomer,
  requireAdmin,
  requireLogin
} from "./services/auth.js";

// Load saved data
loadStore();

let admin = {
  id: 1,
  name: "Test Admin",
  email: "admin@test.com",
  role: "admin"
};

let adminCredentials = {
  accountId: 1,
  password: "Admin123"
};

if (store.accounts.length === 0) {
  store.accounts.push(admin);
  store.credentials.push(adminCredentials);

  saveStore();
}

console.log("Register Test:");

console.log(register("Test Customer", "customer@test.com", "Customer123"));
console.log(register("Another User", "customer@test.com", "Customer123"));
console.log("Login Test:");

console.log(login("customer@test.com", "Customer123"));
console.log("Current User:");

console.log(getCurrentUser());
console.log(isLoggedIn());    // true
console.log(isAdmin());       // false
console.log(isCustomer());    // true

console.log(requireLogin());  // true
console.log(requireAdmin());  // false
console.log(logout());

console.log(getCurrentUser()); // null
console.log(isLoggedIn());     // false
console.log(login("admin@test.com", "Admin123"));
console.log(addAdmin("New Admin", "newadmin@test.com", "NewAdmin123"));
console.log(
  store.accounts.find(function (account) {
    return account.email === "newadmin@test.com";
  })
);