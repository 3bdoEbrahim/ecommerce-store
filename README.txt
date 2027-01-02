# Haven Store - Frontend HTML/CSS starter

## Admin Demo Login

- Practice Code: SHOP10
- Use a registered administrator email.
- No real password is required.

## Included pages
- index.html: home and product catalog
- login.html: login form (includes a Practice Code input)
- register.html: customer registration
- cart.html: shopping cart
- wishlist.html: wishlist
- checkout.html: checkout
- orders.html: customer order history
- admin.html: admin dashboard sections for products, categories, admins, and orders
- admin-login.html: separate administrator login and one-time setup for the first admin
- css/style.css: shared beige/brown responsive styling

## Existing project data
Keep your existing `data/products.json` and `data/categories.json` files. This starter does not overwrite or replace them.

## Important integration note
The home catalog, customer/admin authentication, cart, wishlist, and admin product/category/account forms are wired through `js/app.js`. Checkout and order flows remain starter placeholders.

Open `HTML/admin-login.html` to create the first administrator, then sign in there to manage the store. Administrator role checks in this front-end demo use local storage and are not a substitute for server-side authentication.

All HTML pages are in the project root, so a redirect from any page can use:
`window.location.href = "login.html";`

Adjust this if you later move pages into subfolders.
