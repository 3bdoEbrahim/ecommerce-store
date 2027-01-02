# Haven Store

A browser-based storefront demo built with HTML, CSS, and JavaScript ES modules. It includes customer shopping flows and a separate administrator area.

## Run locally

The app loads JSON data and JavaScript modules, so serve it over HTTP instead of opening the HTML files directly.

From the project root, run:

```powershell
python -m http.server 8000
```

On Windows, `py -m http.server 8000` can be used if the `python` command is unavailable. Then open:

- Store: <http://localhost:8000/index.html>
- Admin login: <http://localhost:8000/HTML/admin-login.html>

There is no package installation or build step.

## Customer features

- Register and log in with a customer email and password.
- Browse and filter the product catalog by category.
- Add products to a cart or wishlist.
- Review the cart, place an order, and view order history.

## Administrator access

### Shared administrator code

**Shared code: `SHOP10`**

This is a demo code, not a real password. The administrator login requires an existing administrator email and this shared code.

### First administrator setup

1. Open `HTML/admin-login.html`.
2. If this browser's store has no administrator yet, create the first administrator with a name and email.
3. Sign in with that email and the shared code `SHOP10`.

If an administrator already exists, the page shows the login form instead of first-admin setup.

After signing in, use the dashboard to open separate pages for:

- `HTML/admin-products.html` — view product images and all product fields; add, edit, or delete products.
- `HTML/admin-categories.html` — add, rename, and delete categories.
- `HTML/admin-accounts.html` — view administrators and add an administrator.
- `HTML/admin-orders.html` — review and manage orders.

Product and category changes are validated before saving. Deleting a category that still has products is blocked. Deleting a product in a pending order is blocked; when deletion is allowed, its cart and wishlist references are removed and existing order history is preserved.

## Data and currency

- `data/products.json` and `data/categories.json` provide the initial catalog data.
- The app saves the current store data in browser `localStorage` under `ecommerce_store_v1`. Data is local to that browser and does not sync to another device.
- Prices are displayed in USD and stored internally as integer cents.

## Project layout

```text
index.html                 Storefront
HTML/                      Customer and administrator pages
css/style.css              Shared styles
js/app.js                  Storefront and administrator UI
js/checkout.js             Checkout and order creation
js/orders.js               Customer and administrator order views
js/data.js                 Store initialization and browser persistence
js/services/               Authentication, cart, product, and wishlist services
data/                      Initial categories and products
```

## Demo limitations

This project has no backend. Accounts, products, carts, wishlists, and orders are stored in the browser. 
The shared administrator code is present in client-side JavaScript, so this demo authentication must not be used to protect a production store or real customer data.
