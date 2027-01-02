import { store, loadStore } from "./data.js";
import { money, showLines } from "./orderLines.js";
import { getCurrentUser } from "./services/auth.js";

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

    container.appendChild(card);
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
