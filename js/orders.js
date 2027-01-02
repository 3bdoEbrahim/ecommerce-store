import { store, loadStore, saveStore } from "./data.js";
import { money, showLines } from "./orderLines.js";
import { getProductById } from "./services/product.js";
import { renderAdminProducts } from "./app.js";
import { isAdmin, getCurrentUser } from "./services/auth.js";

var adminPage = document.getElementById("adminOrdersContainer");
var container = adminPage || document.getElementById("ordersContainer");

function addText(parent, tag, text) {
    var element = document.createElement(tag);
    element.textContent = text;
    parent.appendChild(element);
}

function showOrder(order, admin) {
    var card = document.createElement("article");
    card.className = "content-panel";
    addText(card, "h3", "Order #" + order.id);
    addText(card, "p", new Date(order.date).toLocaleString() + " — " + order.status);

    if (admin) {
        var customer = store.accounts.find(function (account) {
            return account.id === order.customerId;
        });
        var name = customer ? customer.name : "Unknown customer";
        addText(card, "p", "Customer: " + name + " (#" + order.customerId + ")");
    }

    showLines(card, order.lines);
    addText(card, "strong", "Total: " + money(order.total));

    if (admin && order.status === "pending") {
        var actions = document.createElement("div");
        actions.className = "summary-row";
        addButton(actions, order.id, "Confirm order", "confirmed", "btn-primary");
        addButton(actions, order.id, "Reject order", "rejected", "btn-outline");
        card.appendChild(actions);
    }
    container.appendChild(card);
}

function addButton(parent, id, label, status, style) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn " + style;
    button.textContent = label;
    button.onclick = function () {
        updateOrder(id, status);
    };
    parent.appendChild(button);
}

function deductStock(order) {
    if (!order.lines.length) {
        alert("This order has no items.");
        return false;
    }

    var remaining = {};
    for (var i = 0; i < order.lines.length; i++) {
        var line = order.lines[i];
        var product = getProductById(line.productId);
        if (!product || !Number.isInteger(product.stock) || !Number.isInteger(line.quantity) || line.quantity < 1) {
            alert(line.name + " is unavailable or has invalid data. Check the order and stock.");
            return false;
        }

        if (remaining[product.id] === undefined) {
            remaining[product.id] = product.stock;
        }
        var available = remaining[product.id];
        if (available < line.quantity) {
            alert(line.name + " has only " + available + " available. Update stock and try again.");
            return false;
        }
        remaining[product.id] = available - line.quantity;
    }

    store.products.forEach(function (product) {
        if (remaining[product.id] !== undefined) {
            product.stock = remaining[product.id];
        }
    });
    return true;
}

function updateOrder(id, status) {
    if (status !== "confirmed" && status !== "rejected") {
        return;
    }

    try {
        loadStore();
        if (!isAdmin()) {
            showOrders();
            return;
        }

        var order = store.orders.find(function (order) {
            return order.id === id;
        });

        if (!order || order.status !== "pending") {
            showOrders();
            return;
        }

        if (status === "confirmed" && !deductStock(order)) {
            return;
        }

        order.status = status;
        saveStore();
    } catch (error) {
        showOrders();
        alert("Could not save the order decision. Refresh the page and try again.");
        return;
    }

    showOrders();
    if (status === "confirmed") {
        renderAdminProducts();
    }
}

function showOrders() {
    container.textContent = "";

    try {
        loadStore();
        var user = getCurrentUser();
        if (!user || (adminPage && user.role !== "admin")) {
            container.textContent = "Sign in to view orders.";
            return;
        }

        var orders = store.orders.slice();
        orders.sort(function (a, b) {
            return new Date(b.date) - new Date(a.date);
        });

        orders.forEach(function (order) {
            if (user.role === "admin" || (user.role === "customer" && order.customerId === user.id)) {
                showOrder(order, user.role === "admin");
            }
        });

        if (container.children.length === 0) {
            container.textContent = "No orders yet.";
        }
    } catch (error) {
        container.textContent = "Could not load orders. Refresh the page to try again.";
    }
}

window.addEventListener("pageshow", showOrders);
window.addEventListener("storage", showOrders);
