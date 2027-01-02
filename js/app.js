import { initializeStore, store, saveStore } from "./data.js";
import {
    register,
    loginCustomer,
    loginAdmin,
    createInitialAdmin,
    addAdmin,
    getCurrentUser,
    isAdmin,
    isLoggedIn,
    logout
} from "./services/auth.js";
import { getCart, saveCart, getCartTotal } from "./services/cart.js";
import { addToWishlist, removeFromWishlist } from "./services/wishlist.js";
let storeInitialized = false;

try {
    await initializeStore();
    storeInitialized = true;
} catch (error) {
    console.error("Failed to initialize the store:", error);
    let container = document.getElementById("productsContainer");
    if (container !== null) {
        container.textContent = "Could not load products. Run the site through a local server and refresh.";
    }
}

let pageType = document.body.dataset.page;

if (storeInitialized && pageType === "admin") {
    if (!isAdmin()) {
        window.location.replace(isLoggedIn() ? "index.html" : "admin-login.html");
    } else {
        document.body.hidden = false;
    }
}

if (storeInitialized && pageType === "admin-login" && isAdmin()) {
    window.location.replace("admin.html");
}
function updateAuthUI() {
    let user = getCurrentUser();

    let loginLink = document.getElementById("loginLink");
    if (loginLink === null) {
        loginLink = document.querySelector("header a[href$='login.html']");
        if (loginLink !== null) {
            loginLink.id = "loginLink";
        }
    }

    let logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn === null && loginLink !== null) {
        logoutBtn = document.createElement("button");
        logoutBtn.id = "logoutBtn";
        logoutBtn.type = "button";
        logoutBtn.className = loginLink.className;
        logoutBtn.textContent = "Logout";
        loginLink.insertAdjacentElement("afterend", logoutBtn);
    }

    if (loginLink !== null) {
        loginLink.style.display = user === null ? "inline-block" : "none";
    }

    if (logoutBtn !== null) {
        logoutBtn.style.display = user === null ? "none" : "inline-block";

        if (logoutBtn.dataset.authUiBound !== "true") {
            logoutBtn.dataset.authUiBound = "true";
            logoutBtn.addEventListener("click", function () {
                logout();
                window.location.href = "index.html";
            });
        }
    }
}

let registerForm = document.getElementById("registerForm");

if (registerForm !== null) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        let name = document.getElementById("registerName").value;
        let email = document.getElementById("registerEmail").value;
        let password = document.getElementById("registerPassword").value;
        let result = register(name, email, password);
        document.getElementById("registerMessage").textContent = result;

        if (result === "Registration successful") {
            registerForm.reset();
            setTimeout(function () {
                window.location.href = "login.html";
            }, 1000);
        }
    });
}

let loginForm = document.getElementById("loginForm");

if (loginForm !== null) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        let email = document.getElementById("loginEmail").value;
        let password = document.getElementById("loginPassword").value;
        let result = loginCustomer(email, password);
        document.getElementById("loginMessage").textContent = result;

        if (result === "Login successful") {
            loginForm.reset();
            setTimeout(function () {
                window.location.href = "index.html";
            }, 1000);
        }
    });
}

let adminLoginForm = document.getElementById("adminLoginForm");
let initialAdminForm = document.getElementById("initialAdminForm");
let adminLoginPanel = document.getElementById("adminLoginPanel");
let initialAdminPanel = document.getElementById("initialAdminPanel");

if (pageType === "admin-login" && storeInitialized) {
    let hasAdmin = store.accounts.some(function (account) {
        return account.role === "admin";
    });

    if (adminLoginPanel !== null && initialAdminPanel !== null) {
        adminLoginPanel.hidden = !hasAdmin;
        initialAdminPanel.hidden = hasAdmin;
    }
}

if (adminLoginForm !== null) {
    adminLoginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        let email = document.getElementById("adminLoginEmail").value;
        let password = document.getElementById("adminLoginPassword").value;
        let result = loginAdmin(email, password);
        document.getElementById("adminLoginMessage").textContent = result;

        if (result === "Login successful") {
            adminLoginForm.reset();
            window.location.href = "admin.html";
        }
    });
}

if (initialAdminForm !== null) {
    initialAdminForm.addEventListener("submit", function (event) {
        event.preventDefault();
        let name = document.getElementById("initialAdminName").value;
        let email = document.getElementById("initialAdminEmail").value;
        let password = document.getElementById("initialAdminPassword").value;
        let result = createInitialAdmin(name, email, password);
        document.getElementById("initialAdminMessage").textContent = result;

        if (result === "Admin added successfully") {
            initialAdminForm.reset();
            initialAdminPanel.hidden = true;
            adminLoginPanel.hidden = false;
            document.getElementById("adminLoginEmail").value = email.trim();
            document.getElementById("adminLoginMessage").textContent =
                "Administrator created. Sign in to continue.";
        }
    });
}

let productsContainer = document.getElementById("productsContainer");
let categoryFilter = document.getElementById("categoryFilter");
let searchInput = document.getElementById("searchInput");
let sortProducts = document.getElementById("sortProducts");

function setMessage(id, message) {
    let element = document.getElementById(id);
    if (element !== null) {
        element.textContent = message;
    }
}

function getCategoryName(categoryId) {
    let category = store.categories.find(function (item) {
        return item.id === categoryId;
    });
    return category ? category.name : "";
}

function createProductCard(product, wishlistMode) {
    let card = document.createElement("article");
    card.className = "product-card";

    if (product.image) {
        let image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";
        card.appendChild(image);
    }

    let info = document.createElement("div");
    info.className = "product-info";

    let name = document.createElement("h3");
    name.textContent = product.name;
    info.appendChild(name);

    let category = document.createElement("p");
    category.textContent = getCategoryName(product.categoryId);
    info.appendChild(category);

    let description = document.createElement("p");
    description.textContent = product.description;
    info.appendChild(description);

    let price = document.createElement("p");
    price.className = "product-price";
    price.textContent = "USD " + (product.price / 100).toFixed(2);
    info.appendChild(price);

    let stock = document.createElement("p");
    stock.textContent = product.stock === 0 ? "Sold out" : "In stock: " + product.stock;
    info.appendChild(stock);

    let cartButton = document.createElement("button");
    cartButton.type = "button";
    cartButton.className = "btn btn-primary";
    cartButton.dataset.action = "add-to-cart";
    cartButton.dataset.id = product.id;
    cartButton.textContent = "Add to cart";
    cartButton.disabled = product.stock === 0;
    info.appendChild(cartButton);

    let wishlistButton = document.createElement("button");
    wishlistButton.type = "button";
    wishlistButton.className = "btn btn-outline";
    wishlistButton.dataset.action = wishlistMode ? "remove-from-wishlist" : "add-to-wishlist";
    wishlistButton.dataset.id = product.id;
    wishlistButton.textContent = wishlistMode ? "Remove from wishlist" : "Save to wishlist";
    info.appendChild(wishlistButton);

    card.appendChild(info);
    return card;
}

function displayProducts(products) {
    if (productsContainer === null) {
        return;
    }

    productsContainer.innerHTML = "";

    if (products.length === 0) {
        let emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-state";
        emptyMessage.textContent = "No products found.";
        productsContainer.appendChild(emptyMessage);
        return;
    }

    products.forEach(function (product) {
        productsContainer.appendChild(createProductCard(product, false));
    });
}

function renderProducts() {
    if (!storeInitialized) {
        return;
    }

    let searchTerm = searchInput === null ? "" : searchInput.value.trim().toLowerCase();
    let selectedCategory = categoryFilter === null ? "" : categoryFilter.value;
    let visibleProducts = store.products.filter(function (product) {
        let matchesCategory = selectedCategory === "" ||
            selectedCategory === "all" ||
            String(product.categoryId) === selectedCategory;
        let matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
    });

    if (sortProducts !== null && sortProducts.value === "low-high") {
        visibleProducts.sort(function (a, b) { return a.price - b.price; });
    } else if (sortProducts !== null && sortProducts.value === "high-low") {
        visibleProducts.sort(function (a, b) { return b.price - a.price; });
    }

    displayProducts(visibleProducts);
}

function renderCategoryFilter() {
    if (categoryFilter === null) {
        return;
    }

    categoryFilter.innerHTML = "<option value=''>All categories</option>";
    store.categories.forEach(function (category) {
        let option = document.createElement("option");
        option.value = category.id;
        option.textContent = category.name;
        categoryFilter.appendChild(option);
    });
}

function getCustomerCart(createIfMissing) {
    let user = getCurrentUser();
    if (user === null) {
        return null;
    }

    let cart = getCart(user.id);
    if (cart === undefined && createIfMissing) {
        cart = { customerId: user.id, lines: [] };
        saveCart(cart);
    }
    return cart || null;
}

function setCartTotal(totalInPiastres) {
    let total = document.getElementById("cartTotal");
    if (total !== null) {
        total.textContent = "USD " + (totalInPiastres / 100).toFixed(2);
    }
}

function renderCart() {
    let container = document.getElementById("cartContainer");
    if (container === null) {
        return;
    }

    container.innerHTML = "";
    setMessage("cartMessage", "");
    let user = getCurrentUser();
    let cart = getCustomerCart(false);

    if (user === null || cart === null || cart.lines.length === 0) {
        let emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-state";
        emptyMessage.textContent = user === null
            ? "Log in to view and manage your cart."
            : "Your cart is empty.";
        container.appendChild(emptyMessage);
        setCartTotal(0);
        return;
    }

    cart.lines.forEach(function (line) {
        let product = store.products.find(function (item) {
            return item.id === line.productId;
        });
        if (product === undefined) {
            return;
        }

        let row = document.createElement("div");
        row.className = "cart-line";

        let name = document.createElement("p");
        name.textContent = product.name + " - USD " + (product.price / 100).toFixed(2);
        row.appendChild(name);

        let label = document.createElement("label");
        label.textContent = "Quantity ";
        let input = document.createElement("input");
        input.type = "number";
        input.className = "quantityInput";
        input.min = "1";
        input.max = product.stock;
        input.value = line.quantity;
        input.dataset.id = product.id;
        label.appendChild(input);
        row.appendChild(label);

        let subtotal = document.createElement("p");
        subtotal.textContent = "Subtotal: USD " +
            ((product.price * line.quantity) / 100).toFixed(2);
        row.appendChild(subtotal);

        let updateButton = document.createElement("button");
        updateButton.type = "button";
        updateButton.className = "btn btn-outline updateQuantityBtn";
        updateButton.dataset.id = product.id;
        updateButton.textContent = "Update";
        row.appendChild(updateButton);

        let removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-outline removeFromCartBtn";
        removeButton.dataset.id = product.id;
        removeButton.textContent = "Remove";
        row.appendChild(removeButton);

        container.appendChild(row);
    });

    setCartTotal(getCartTotal(user.id));
}

function addProductToCart(productId) {
    let user = getCurrentUser();
    if (user === null) {
        setMessage("catalogMessage", "Log in to add products to your cart.");
        return;
    }

    let product = store.products.find(function (item) { return item.id === productId; });
    if (product === undefined || product.stock === 0) {
        return;
    }

    let cart = getCustomerCart(true);
    let line = cart.lines.find(function (item) { return item.productId === productId; });
    if (line !== undefined) {
        if (line.quantity >= product.stock) {
            setMessage("catalogMessage", "You have added all available stock.");
            return;
        }
        line.quantity += 1;
    } else {
        cart.lines.push({ productId: productId, quantity: 1 });
    }

    saveCart(cart);
    setMessage("catalogMessage", "Product added to your cart.");
    renderCart();
}

function updateCartQuantity(productId, quantity) {
    let cart = getCustomerCart(false);
    let product = store.products.find(function (item) { return item.id === productId; });
    if (cart === null || product === undefined) {
        return;
    }

    let line = cart.lines.find(function (item) { return item.productId === productId; });
    if (line === undefined) {
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
        setMessage("cartMessage", "Quantity must be a whole number from 1 to " + product.stock + ".");
        return;
    }

    line.quantity = quantity;
    saveCart(cart);
    renderCart();
}

function removeProductFromCart(productId) {
    let cart = getCustomerCart(false);
    if (cart === null) {
        return;
    }

    cart.lines = cart.lines.filter(function (line) { return line.productId !== productId; });
    saveCart(cart);
    renderCart();
}

function getCustomerWishlist() {
    let user = getCurrentUser();
    if (user === null) {
        return null;
    }
    return store.wishlists.find(function (item) {
        return item.customerId === user.id;
    }) || null;
}

function renderWishlist() {
    let container = document.getElementById("wishlistContainer");
    if (container === null) {
        return;
    }

    container.innerHTML = "";
    setMessage("wishlistMessage", "");
    let user = getCurrentUser();
    let wishlist = getCustomerWishlist();

    if (user === null || wishlist === null || wishlist.productIds.length === 0) {
        let emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-state";
        emptyMessage.textContent = user === null
            ? "Log in to save and view your wishlist."
            : "Your wishlist is empty.";
        container.appendChild(emptyMessage);
        return;
    }

    wishlist.productIds.forEach(function (productId) {
        let product = store.products.find(function (item) { return item.id === productId; });
        if (product !== undefined) {
            container.appendChild(createProductCard(product, true));
        }
    });
}

function renderAdminCategoryOptions() {
    let select = document.getElementById("productCategory");
    if (select === null) {
        return;
    }

    select.innerHTML = "<option value=''>Choose category</option>";
    store.categories.forEach(function (category) {
        let option = document.createElement("option");
        option.value = category.id;
        option.textContent = category.name;
        select.appendChild(option);
    });
}

export function renderAdminProducts() {
    let container = document.getElementById("adminProductsContainer");
    if (container === null) {
        return;
    }

    container.innerHTML = "";
    if (store.products.length === 0) {
        container.textContent = "No products.";
        return;
    }

    store.products.forEach(function (product) {
        let row = document.createElement("div");
        row.className = "cart-line";

        let details = document.createElement("p");
        details.textContent = product.name + " — " + getCategoryName(product.categoryId) +
            " — USD " + (product.price / 100).toFixed(2) + " — Stock: " + product.stock;
        row.appendChild(details);

        let removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-outline";
        removeButton.dataset.removeProduct = product.id;
        removeButton.textContent = "Delete";
        row.appendChild(removeButton);
        container.appendChild(row);
    });
}

function renderAdminCategories() {
    let container = document.getElementById("adminCategoriesContainer");
    if (container === null) {
        return;
    }

    container.innerHTML = "";
    store.categories.forEach(function (category) {
        let row = document.createElement("div");
        row.className = "cart-line";

        let name = document.createElement("p");
        name.textContent = category.name;
        row.appendChild(name);

        let removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-outline";
        removeButton.dataset.removeCategory = category.id;
        removeButton.textContent = "Delete";
        row.appendChild(removeButton);
        container.appendChild(row);
    });
}

function renderAdminAccounts() {
    let container = document.getElementById("adminAccountsContainer");
    if (container === null) {
        return;
    }

    container.innerHTML = "";
    let admins = store.accounts.filter(function (account) {
        return account.role === "admin";
    });

    admins.forEach(function (account) {
        let row = document.createElement("p");
        row.textContent = account.name + " — " + account.email;
        container.appendChild(row);
    });
}

function handleProductAction(event) {
    let button = event.target.closest("button[data-action]");
    if (button === null) {
        return;
    }

    let productId = Number(button.dataset.id);
    if (button.dataset.action === "add-to-cart") {
        addProductToCart(productId);
    } else if (button.dataset.action === "add-to-wishlist") {
        let user = getCurrentUser();
        if (user === null) {
            setMessage("catalogMessage", "Log in to save products to your wishlist.");
            return;
        }

        let wishlist = getCustomerWishlist();
        if (wishlist !== null && wishlist.productIds.includes(productId)) {
            setMessage("catalogMessage", "This product is already in your wishlist.");
            return;
        }

        addToWishlist(productId);
        setMessage("catalogMessage", "Product added to your wishlist.");
        renderWishlist();
    } else if (button.dataset.action === "remove-from-wishlist") {
        removeFromWishlist(productId);
        renderWishlist();
        setMessage("wishlistMessage", "Product removed from your wishlist.");
    }
}

if (storeInitialized) {
    renderCategoryFilter();
    renderProducts();
    renderCart();
    renderWishlist();
    renderAdminCategoryOptions();
    renderAdminProducts();
    renderAdminCategories();
    renderAdminAccounts();
}

let addAdminForm = document.getElementById("addAdminForm");
if (addAdminForm !== null) {
    addAdminForm.addEventListener("submit", function (event) {
        event.preventDefault();
        let result = addAdmin(
            document.getElementById("adminName").value,
            document.getElementById("adminEmail").value,
            document.getElementById("adminPassword").value
        );
        setMessage("adminMessage", result);

        if (result === "Admin added successfully") {
            addAdminForm.reset();
            renderAdminAccounts();
        }
    });
}

let productForm = document.getElementById("productForm");
if (productForm !== null) {
    productForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!isAdmin()) {
            setMessage("productMessage", "Access denied. Admin only.");
            return;
        }

        let name = document.getElementById("productName").value.trim();
        let price = Number(document.getElementById("productPrice").value);
        let stock = Number(document.getElementById("productStock").value);
        let categoryId = Number(document.getElementById("productCategory").value);

        if (name === "" || !Number.isFinite(price) || price < 0 ||
            !Number.isInteger(stock) || stock < 0 ||
            !store.categories.some(function (category) { return category.id === categoryId; })) {
            setMessage("productMessage", "Enter a valid name, price, stock, and category.");
            return;
        }

        let nextId = store.products.reduce(function (maxId, product) {
            return Math.max(maxId, Number(product.id) || 0);
        }, 0) + 1;

        store.products.push({
            id: nextId,
            name: name,
            image: document.getElementById("productImage").value.trim(),
            categoryId: categoryId,
            price: Math.round(price * 100),
            description: document.getElementById("productDescription").value.trim(),
            stock: stock
        });
        saveStore();
        productForm.reset();
        setMessage("productMessage", "Product added.");
        renderAdminProducts();
    });
}

let categoryForm = document.getElementById("categoryForm");
if (categoryForm !== null) {
    categoryForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!isAdmin()) {
            setMessage("categoryMessage", "Access denied. Admin only.");
            return;
        }

        let name = document.getElementById("categoryName").value.trim();
        let exists = store.categories.some(function (category) {
            return category.name.toLowerCase() === name.toLowerCase();
        });

        if (name === "" || exists) {
            setMessage("categoryMessage", name === "" ? "Category name is required." : "Category already exists.");
            return;
        }

        let nextId = store.categories.reduce(function (maxId, category) {
            return Math.max(maxId, Number(category.id) || 0);
        }, 0) + 1;
        store.categories.push({ id: nextId, name: name });
        saveStore();
        categoryForm.reset();
        setMessage("categoryMessage", "Category added.");
        renderAdminCategories();
        renderAdminCategoryOptions();
        renderCategoryFilter();
    });
}

let adminProductsContainer = document.getElementById("adminProductsContainer");
if (adminProductsContainer !== null) {
    adminProductsContainer.addEventListener("click", function (event) {
        let button = event.target.closest("button[data-remove-product]");
        if (button === null || !isAdmin()) {
            return;
        }

        let productId = Number(button.dataset.removeProduct);
        store.products = store.products.filter(function (product) {
            return product.id !== productId;
        });
        store.carts.forEach(function (cart) {
            cart.lines = cart.lines.filter(function (line) {
                return line.productId !== productId;
            });
        });
        store.wishlists.forEach(function (wishlist) {
            wishlist.productIds = wishlist.productIds.filter(function (id) {
                return id !== productId;
            });
        });
        saveStore();
        renderAdminProducts();
    });
}

let adminCategoriesContainer = document.getElementById("adminCategoriesContainer");
if (adminCategoriesContainer !== null) {
    adminCategoriesContainer.addEventListener("click", function (event) {
        let button = event.target.closest("button[data-remove-category]");
        if (button === null || !isAdmin()) {
            return;
        }

        let categoryId = Number(button.dataset.removeCategory);
        let hasProducts = store.products.some(function (product) {
            return product.categoryId === categoryId;
        });
        if (hasProducts) {
            setMessage("categoryMessage", "Move or delete this category's products first.");
            return;
        }

        store.categories = store.categories.filter(function (category) {
            return category.id !== categoryId;
        });
        saveStore();
        renderAdminCategories();
        renderAdminCategoryOptions();
        renderCategoryFilter();
    });
}

if (categoryFilter !== null) {
    categoryFilter.addEventListener("change", renderProducts);
}
if (searchInput !== null) {
    searchInput.addEventListener("input", renderProducts);
}
if (sortProducts !== null) {
    sortProducts.addEventListener("change", renderProducts);
}
if (productsContainer !== null) {
    productsContainer.addEventListener("click", handleProductAction);
}

let wishlistContainer = document.getElementById("wishlistContainer");
if (wishlistContainer !== null) {
    wishlistContainer.addEventListener("click", handleProductAction);
}

let cartContainer = document.getElementById("cartContainer");
if (cartContainer !== null) {
    cartContainer.addEventListener("click", function (event) {
        let button = event.target.closest("button");
        if (button === null) {
            return;
        }

        let productId = Number(button.dataset.id);
        if (button.classList.contains("removeFromCartBtn")) {
            removeProductFromCart(productId);
        } else if (button.classList.contains("updateQuantityBtn")) {
            let input = cartContainer.querySelector(
                ".quantityInput[data-id='" + productId + "']"
            );
            updateCartQuantity(productId, Number(input.value));
        }
    });
}
updateAuthUI();