//Register, login, logout, admin and role checks

// Authentication Services

import { store, saveStore } from "../data.js";

// 1. Get Current User

export function getCurrentUser() {
  // Get the logged-in user from sessionStorage
  let savedUser = sessionStorage.getItem("ecommerce_active_user");

  // If nobody is logged in
  if (savedUser === null) {
    return null;
  }

  // Convert JSON text into a JavaScript object
  return JSON.parse(savedUser);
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
    // Find the highest existing account ID
    let highestId = Math.max(
      ...store.accounts.map(function (account) {
        return account.id;
      }),
    );

    newId = highestId + 1;
  }

  // Create Account object
  let newAccount = {
    id: newId,
    name: name,
    email: email,
    role: "customer",
  };

  // Create Credentials object separately
  let newCredentials = {
    accountId: newId,
    password: password,
  };

  // Save Account in accounts collection
  store.accounts.push(newAccount);

  // Save password in credentials collection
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
  sessionStorage.setItem("ecommerce_active_user", JSON.stringify(account));

  return "Login successful";
}

// 4. Logout

export function logout() {
  // Remove the active user from sessionStorage
  sessionStorage.removeItem("ecommerce_active_user");

  return "Logout successful";
}
