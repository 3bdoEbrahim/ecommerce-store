//Register, login, logout, admin and role checks

// Authentication Services

import { store, saveStore } from "../data.js";

// 1. Get Current User

export function getCurrentUser() {

    let savedId = sessionStorage.getItem("ecommerce_active_user");

    if (savedId === null) {
        return null;
    }

    let account = store.accounts.find(function (item) {
        return item.id === Number(savedId);
    });

    return account || null;
}

// 2. Register a New Customer


export function register(name, email, password) {
  // Remove extra spaces from name and email
  name = name.trim();
  email = email.trim().toLowerCase();

  // Check if any field is empty
  if (name === "" || email === "" || password.trim() === "") {
    return "All fields are required";
  }

  // Check email format
  let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return "Invalid email format";
  }

  // Check password length
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  // Check if email already exists
  let existingAccount = store.accounts.find(function (account) {
    return account.email.toLowerCase() === email;
  });

  if (existingAccount !== undefined) {
    return "Email already registered";
  }

  // Generate a new account ID
  let newId = 1;

  if (store.accounts.length > 0) {
    let highestId = Math.max(
      ...store.accounts.map(function (account) {
        return account.id;
      })
    );

    newId = highestId + 1;
  }

  // Create Account object
  let newAccount = {
    id: newId,
    name: name,
    email: email,
    role: "customer"
  };

  // Create Credentials object separately
  let newCredentials = {
    accountId: newId,
    password: password
  };

  // Save account and credentials
  store.accounts.push(newAccount);
  store.credentials.push(newCredentials);

  // Save everything in localStorage
  saveStore();

  return "Registration successful";
}

// 3. Login

export function login(email, password) {
  // Remove extra spaces and make email lowercase
  email = email.trim().toLowerCase();

  // Check if fields are empty
  if (email === "" || password.trim() === "") {
    return "Email and password are required";
  }

  // Find account using email
  let account = store.accounts.find(function (item) {
    return item.email.toLowerCase() === email;
  });

  // Check if account exists
  if (account === undefined) {
    return "Account not found";
  }

  // Find the credentials belonging to this account
  let credential = store.credentials.find(function (item) {
    return item.accountId === account.id;
  });

  // Check if credentials exist and password is correct
  if (credential === undefined || credential.password !== password) {
    return "Incorrect password";
  }

  // Save logged-in user in sessionStorage
  sessionStorage.setItem(
    "ecommerce_active_user",
    account.id
  );
  return "Login successful";
}

// 4. Logout

export function logout() {
  // Remove the active user from sessionStorage
  sessionStorage.removeItem("ecommerce_active_user");

  return "Logout successful";
}


// 5. Add a New Admin

export function addAdmin(name, email, password) {
  // Check if current user is an admin
  let currentUser = getCurrentUser();

  if (currentUser === null || currentUser.role !== "admin") {
    return "Access denied. Admin only";
  }

  // Remove extra spaces
  name = name.trim();
  email = email.trim().toLowerCase();

  // Check empty fields
  if (name === "" || email === "" || password.trim() === "") {
    return "All fields are required";
  }

  // Check email format
  let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return "Invalid email format";
  }

  // Check password length
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  // Check if email already exists
  let existingAccount = store.accounts.find(function (account) {
    return account.email.toLowerCase() === email;
  });

  if (existingAccount !== undefined) {
    return "Email already registered";
  }

  // Generate new ID
  let newId = 1;

  if (store.accounts.length > 0) {
    let highestId = Math.max(
      ...store.accounts.map(function (account) {
        return account.id;
      })
    );

    newId = highestId + 1;
  }

  // Create Admin Account
  let newAccount = {
    id: newId,
    name: name,
    email: email,
    role: "admin"
  };

  // Create Credentials separately
  let newCredentials = {
    accountId: newId,
    password: password
  };

  store.accounts.push(newAccount);
  store.credentials.push(newCredentials);

  saveStore();

  return "Admin added successfully";
}

// 6. Check if user is logged in

export function isLoggedIn() {
  return getCurrentUser() !== null;
}
// 7. Check if current user is admin

export function isAdmin() {
  let currentUser = getCurrentUser();

  return currentUser !== null && currentUser.role === "admin";
}
// 8. Check if current user is customer

export function isCustomer() {
  let currentUser = getCurrentUser();

  return currentUser !== null && currentUser.role === "customer";
}
// 9. Require Admin Access

export function requireAdmin() {
  if (!isAdmin()) {
    return false;
  }

  return true;
}
// 10. Require Login

export function requireLogin() {
  if (!isLoggedIn()) {
    return false;
  }

  return true;
}