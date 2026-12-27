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
      "<button " +
      disabled +
      ">Add to cart</button>" +
      "<button>Save to wishlist</button>";

    container.appendChild(card);
  });
}

document
  .getElementById("categoryFilter")
  .addEventListener("change", renderProducts);

renderCategoryFilter();
renderProducts();
