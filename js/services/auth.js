// Authentication 
import { store, saveStore } from "../data.js";
// Admin code 
const ADMIN_PRACTICE_CODE = "SHOP10";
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

function createAccount(name, email, password, role) {
    name = name.trim();
    email = email.trim().toLowerCase();
    if (name === "" || email === "") {
        return "Name and email are required";
    }
    if (role === "customer" && password.trim() === "") {
        return "Password is required";
    }
    let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        return "Invalid email format";
    }
    if (role === "customer" && password.length < 8) {
        return "Password must be at least 8 characters";
    }
    let existingAccount = store.accounts.find(function (account) {
        return account.email.toLowerCase() === email;
    });
    if (existingAccount !== undefined) {
        return "Email already registered";
    }
    let newId = 1;
    if (store.accounts.length > 0) {
        let highestId = Math.max(
            ...store.accounts.map(function (account) {
                return account.id;
            })
        );

        newId = highestId + 1;
    }
    let newAccount = {
        id: newId,
        name: name,
        email: email,
        role: role
    };
    store.accounts.push(newAccount);

    // Store credentials only for customers
    if (role === "customer") {
        store.credentials.push({
            accountId: newId,
            password: password
        });
    }
    saveStore();
    return role === "admin" ? "Admin added successfully" : "Registration successful";
}

// 2. Register a New Customer
export function register(name, email, password) {
  return createAccount(name, email, password, "customer");
}

// 3. Login

function authenticate(email, password, requiredRole) {
  email = email.trim().toLowerCase();

  if (email === "" || password.trim() === "") {
    return "Email and password are required";
  }

  let account = store.accounts.find(function (item) {
    return item.email.toLowerCase() === email;
  });

  if (account === undefined || (requiredRole !== null && account.role !== requiredRole)) {
    if (requiredRole === "admin") {
      return "Invalid administrator email or password";
    }
    return requiredRole === "customer" ? "Customer account not found" : "Account not found";
  }

  let credential = store.credentials.find(function (item) {
    return item.accountId === account.id;
  });

  if (credential === undefined || credential.password !== password) {
    return requiredRole === null ? "Incorrect password" : "Invalid email or password";
  }

  sessionStorage.setItem("ecommerce_active_user", account.id);
  return "Login successful";
}

export function login(email, password) {
  return authenticate(email, password, null);
}

export function loginCustomer(email, password) {
  return authenticate(email, password, "customer");
}

export function loginAdmin(email, code) {
    email = email.trim().toLowerCase();
    code = code.trim();

    if (email === "" || code === "") {
        return "Email and practice code are required";
    }

    let account = store.accounts.find(function (item) {
        return item.email.toLowerCase() === email;
    });

    if (account === undefined || account.role !== "admin") {
        return "No administrator account found for this email";
    }

    if (code !== ADMIN_PRACTICE_CODE) {
        return "Invalid shared administrator code";
    }

    sessionStorage.setItem("ecommerce_active_user", account.id);

    return "Login successful";
}

// 4. Logout

export function logout() {
  // Remove the active user from sessionStorage
  sessionStorage.removeItem("ecommerce_active_user");

  return "Logout successful";
}


// 5. Add a New Admin
export function addAdmin(name, email) {
    let currentUser = getCurrentUser();

    if (currentUser === null || currentUser.role !== "admin") {
        return "Access denied. Admin only";
    }

    return createAccount(name, email, "", "admin");
}

export function createInitialAdmin(name, email) {
    let existingAdmin = store.accounts.find(function (account) {
        return account.role === "admin";
    });
    if (existingAdmin !== undefined) {
        return "Initial administrator setup is already complete";
    }
    return createAccount(name, email, "", "admin");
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