
// Store, loadStore(), saveStore()

// 1. Main Store

export var store = {
    accounts: [],
    credentials: [],
    categories: [],
    products: [],
    carts: [],
    wishlists: [],
    orders: []
};

// 2. Load Store from localStorage

export function loadStore() {

    let savedData = localStorage.getItem("ecommerce_store_v1");

    if (savedData === null) {
        return store;
    }

    store = JSON.parse(savedData);

    // Support old saved data
    if (store.credentials === undefined) {
        store.credentials = [];
    }

    return store;
}

// 3. Save Store in localStorage

export function saveStore() {

    let storeJSON = JSON.stringify(store);

    localStorage.setItem("ecommerce_store_v1", storeJSON);
}

// 4. Initialize Store from JSON files

export async function initializeStore() {

    let savedData = localStorage.getItem("ecommerce_store_v1");

    // Load existing data
    if (savedData !== null) {
        loadStore();

        if (Array.isArray(store.products) && store.products.length > 0) {
            return;
        }
    }

    // Fetch JSON files
    let productsResponse = await fetch(new URL("../data/products.json", import.meta.url));
    let categoriesResponse = await fetch(new URL("../data/categories.json", import.meta.url));

    if (!productsResponse.ok || !categoriesResponse.ok) {
        throw new Error("Failed to load JSON files");
    }

    let productsData = await productsResponse.json();
    let categoriesData = await categoriesResponse.json();

    if (!Array.isArray(store.categories) || store.categories.length === 0) {
        store.categories = categoriesData.map(function (category, index) {
            return {
                id: index + 1,
                name: category.name
            };
        });
    }

    // Convert products
    store.products = productsData.products.map(function (product) {

        let category = store.categories.find(function (cat) {
            return cat.name.toLowerCase().replace(/\s+/g, "-") === product.category.toLowerCase();
        });

        return {
            id: product.id,
            name: product.title,
            image: product.thumbnail,
            categoryId: category ? category.id : null,
            price: Math.round(product.price * 100),
            description: product.description,
            stock: product.stock
        };
    });

    saveStore();
}

