// Temporary sample data until loadStore() is ready
let categories = [
  { id: "C01", name: "Stationery" },
  { id: "C02", name: "Gifts" },
];

let products = [
  {
    id: "P01",
    name: "Notebook",
    image: "images/notebook.jpg",
    categoryId: "C01",
    price: 35.0,
    description: "A lined notebook.",
    stock: 3,
  },
  {
    id: "P02",
    name: "Pen",
    image: "images/pen.jpg",
    categoryId: "C01",
    price: 10.0,
    description: "A blue pen.",
    stock: 5,
  },
  {
    id: "P03",
    name: "Mug",
    image: "images/mug.jpg",
    categoryId: "C02",
    price: 80.0,
    description: "A ceramic mug.",
    stock: 0,
  },
  {
    id: "P04",
    name: "Bookmark",
    image: "images/bookmark.jpg",
    categoryId: "C02",
    price: 15.0,
    description: "A paper bookmark.",
    stock: 4,
  },
];

function getCategoryName(categoryId) {
  let category = categories.find(function (item) {
    return item.id === categoryId;
  });
  return category ? category.name : "";
}

function renderCategoryFilter() {
  let select = document.getElementById("categoryFilter");
  categories.forEach(function (category) {
    let option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    select.appendChild(option);
  });
}

function renderProducts() {
  let selectedCategory = document.getElementById("categoryFilter").value;
  let container = document.getElementById("productsContainer");
  let message = document.getElementById("catalogMessage");
  container.innerHTML = "";
  message.textContent = "";

  let visibleProducts = products.filter(function (product) {
    return (
      selectedCategory === "all" || product.categoryId === selectedCategory
    );
  });

  if (visibleProducts.length === 0) {
    message.textContent = "No products found in this category.";
    return;
  }

  visibleProducts.forEach(function (product) {
    let card = document.createElement("div");
    card.className = "product-card";

    let availability =
      product.stock === 0 ? "Sold out" : "In stock: " + product.stock;
    let disabled = product.stock === 0 ? "disabled" : "";

    card.innerHTML =
      "<img src='" +
      product.image +
      "' alt='" +
      product.name +
      "'>" +
      "<h3>" +
      product.name +
      "</h3>" +
      "<p>" +
      getCategoryName(product.categoryId) +
      "</p>" +
      "<p>" +
      product.description +
      "</p>" +
      "<p>EGP " +
      product.price.toFixed(2) +
      "</p>" +
      "<p>" +
      availability +
      "</p>" +
      "<button class='addToCartBtn' data-id='" +
      product.id +
      "' " +
      disabled +
      ">Add to cart</button>" +
      "<button class='addToWishlistBtn' data-id='" +
      product.id +
      "'>Save to wishlist</button>";

    container.appendChild(card);
  });
}

document
  .getElementById("categoryFilter")
  .addEventListener("change", renderProducts);

renderCategoryFilter();
renderProducts();

let cart = { customerId: "temp", lines: [] };

function addToCart(productId) {
  let product = products.find(function (item) {
    return item.id === productId;
  });
  if (!product || product.stock === 0) {
    return;
  }

  let line = cart.lines.find(function (item) {
    return item.productId === productId;
  });

  if (line) {
    if (line.quantity < product.stock) {
      line.quantity++;
    }
  } else {
    cart.lines.push({ productId: productId, quantity: 1 });
  }

  renderCart();
}

function getCartTotal() {
  let totalPiastres = 0;
  cart.lines.forEach(function (line) {
    let product = products.find(function (item) {
      return item.id === line.productId;
    });
    totalPiastres += Math.round(product.price * 100) * line.quantity;
  });
  return totalPiastres / 100;
}
function renderCart() {
  let container = document.getElementById("cartContainer");
  let message = document.getElementById("cartMessage");
  let total = document.getElementById("cartTotal");
  container.innerHTML = "";
  message.textContent = "";

  if (cart.lines.length === 0) {
    message.textContent = "Your cart is empty.";
    total.textContent = "";
    return;
  }

  cart.lines.forEach(function (line) {
    let product = products.find(function (item) {
      return item.id === line.productId;
    });
    let subtotalPiastres = Math.round(product.price * 100) * line.quantity;

    let row = document.createElement("div");
    row.className = "cart-line";
    row.innerHTML =
      "<img src='" +
      product.image +
      "' alt='" +
      product.name +
      "'>" +
      "<p>" +
      product.name +
      " - EGP " +
      product.price.toFixed(2) +
      "</p>" +
      "<label>Quantity <input type='number' class='quantityInput' data-id='" +
      line.productId +
      "' value='" +
      line.quantity +
      "'></label>" +
      "<button class='updateQuantityBtn' data-id='" +
      line.productId +
      "'>Update</button>" +
      "<button class='removeFromCartBtn' data-id='" +
      line.productId +
      "'>Remove</button>" +
      "<p>Subtotal: EGP " +
      (subtotalPiastres / 100).toFixed(2) +
      "</p>";
    container.appendChild(row);
  });

  total.textContent = "Total: EGP " + getCartTotal().toFixed(2);
}

document
  .getElementById("productsContainer")
  .addEventListener("click", function (event) {
    if (event.target.classList.contains("addToCartBtn")) {
      addToCart(event.target.dataset.id);
    }
    if (event.target.classList.contains("addToWishlistBtn")) {
      addToWishlist(event.target.dataset.id);
    }
  });

renderCart();

function updateCartQuantity(productId, quantity) {
  let product = products.find(function (item) {
    return item.id === productId;
  });
  let line = cart.lines.find(function (item) {
    return item.productId === productId;
  });
  let message = document.getElementById("cartMessage");

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
    message.textContent =
      "Quantity must be a whole number from 1 to " + product.stock + ".";
    renderCart();
    document.getElementById("cartMessage").textContent =
      "Quantity must be a whole number from 1 to " + product.stock + ".";
    return;
  }

  line.quantity = quantity;
  renderCart();
}

function removeFromCart(productId) {
  cart.lines = cart.lines.filter(function (line) {
    return line.productId !== productId;
  });
  renderCart();
}

document
  .getElementById("cartContainer")
  .addEventListener("click", function (event) {
    let productId = event.target.dataset.id;

    if (event.target.classList.contains("removeFromCartBtn")) {
      removeFromCart(productId);
    }

    if (event.target.classList.contains("updateQuantityBtn")) {
      let input = document.querySelector(
        ".quantityInput[data-id='" + productId + "']",
      );
      updateCartQuantity(productId, Number(input.value));
    }
  });
///////////////
/*wishlist */
//////////////
let wishlist = { customerId: "temp", productIds: [] };

function addToWishlist(productId) {
  let message = document.getElementById("wishlistMessage");

  if (wishlist.productIds.includes(productId)) {
    message.textContent = "This product is already in your wishlist.";
    return;
  }

  wishlist.productIds.push(productId);
  renderWishlist();
}

function removeFromWishlist(productId) {
  wishlist.productIds = wishlist.productIds.filter(function (id) {
    return id !== productId;
  });
  renderWishlist();
}

function renderWishlist() {
  let container = document.getElementById("wishlistContainer");
  let message = document.getElementById("wishlistMessage");
  container.innerHTML = "";
  message.textContent = "";

  if (wishlist.productIds.length === 0) {
    message.textContent = "Your wishlist is empty.";
    return;
  }

  wishlist.productIds.forEach(function (productId) {
    let product = products.find(function (item) {
      return item.id === productId;
    });
    if (!product) {
      return;
    }

    let row = document.createElement("div");
    row.className = "cart-line";
    row.innerHTML =
      "<p>" +
      product.name +
      " - EGP " +
      product.price.toFixed(2) +
      "</p>" +
      "<button class='removeFromWishlistBtn' data-id='" +
      product.id +
      "'>Remove</button>";
    container.appendChild(row);
  });
}

document
  .getElementById("wishlistContainer")
  .addEventListener("click", function (event) {
    if (event.target.classList.contains("removeFromWishlistBtn")) {
      removeFromWishlist(event.target.dataset.id);
    }
  });

renderWishlist();
