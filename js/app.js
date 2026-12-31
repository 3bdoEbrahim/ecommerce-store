
import { initializeStore, store } from "./data.js";

import {
    register,
    login
} from "./services/auth.js";

// Initialize Store
let storeInitialized = false;

try {
    await initializeStore();
    storeInitialized = true;
} catch (error) {
    console.error("Failed to initialize the store:", error);

    let productsContainer = document.getElementById("productsContainer");

    if (productsContainer !== null) {
        productsContainer.innerHTML =
            "<p class='empty-state'>Could not load products. Run the site through a local server and refresh.</p>";
    }
}


// Registration

let registerForm = document.getElementById("registerForm");

if (registerForm !== null) {

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        let name = document.getElementById("registerName").value;
        let email = document.getElementById("registerEmail").value;
        let password = document.getElementById("registerPassword").value;

        let result = register(name, email, password);

        let message = document.getElementById("registerMessage");

        message.textContent = result;

        if (result === "Registration successful") {
            registerForm.reset();

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1000);
        }
    });
}


// Login

let loginForm = document.getElementById("loginForm");

if (loginForm !== null) {

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        let email = document.getElementById("loginEmail").value;
        let password = document.getElementById("loginPassword").value;
        let practiceCode = document.getElementById("practiceCode").value;

        let result = login(email, password, practiceCode);

        let message = document.getElementById("loginMessage");

        message.textContent = result;

        if (result === "Login successful") {
            loginForm.reset();

            setTimeout(function () {
                window.location.href = "index.html";
            }, 1000);
        }
    });
}


// PRODUCT

let productsContainer = document.getElementById("productsContainer");

// Display Products

function displayProducts(products) {

    if (productsContainer === null) {
        return;
    }

    productsContainer.innerHTML = "";

    if (products.length === 0) {
        productsContainer.innerHTML = "<p class='empty-state'>No products found.</p>";
        return;
    }

    products.forEach(function (product) {

        let card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <p class="product-price">$${product.price / 100}</p>
                <p>Stock: ${product.stock}</p>
                <button class="btn btn-primary">Add to Cart</button>
            </div>
        `;

        productsContainer.appendChild(card);
    });
}

// Show all products
if (storeInitialized) {
    displayProducts(store.products);
}
