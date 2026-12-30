# Haven Store - Frontend HTML/CSS starter

## Included pages
- index.html: home and product catalog
- login.html: login form (includes a Practice Code input)
- register.html: customer registration
- cart.html: shopping cart
- wishlist.html: wishlist
- checkout.html: checkout
- orders.html: customer order history
- admin.html: admin dashboard sections for products, categories, admins, and orders
- css/style.css: shared beige/brown responsive styling

## Existing project data
Keep your existing `data/products.json` and `data/categories.json` files. This starter does not overwrite or replace them.

## Important integration note
The pages include `js/app.js` as a module entry point, but the HTML forms and containers still need to be connected to your actual JavaScript functions. The element IDs are provided as hooks for that work. If your `app.js` is not ready to handle every page yet, temporarily remove the script tag from pages you have not wired.

All HTML pages are in the project root, so a redirect from any page can use:
`window.location.href = "login.html";`

Adjust this if you later move pages into subfolders.
