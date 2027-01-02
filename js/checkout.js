import { money, showLines } from "./orderLines.js";
import { loadStore, saveStore, store } from "./data.js";
import { getCurrentUser } from "./services/auth.js";
import { getCart, getCartTotal } from "./services/cart.js";
import { getProductById } from "./services/product.js";

var summary = document.getElementById("checkoutSummary");
var total = document.getElementById("checkoutTotal");
var button = document.getElementById("confirmOrderBtn");
var message = document.getElementById("checkoutMessage");
var reviewedLines = [];

function showCheckout(submit) {
    summary.textContent = "";
    total.textContent = money(0);
    button.disabled = true;
    message.textContent = "";

    var previousLines = reviewedLines;
    reviewedLines = [];

    try {
        if (!localStorage.getItem("ecommerce_store_v1")) {
            message.textContent = "Open the store and sign in again.";
            return;
        }
        loadStore();
        var user = getCurrentUser();
        if (user && user.role === "admin") {
            window.location.replace("admin.html");
            return;
        }
        if (!user || user.role !== "customer") {
            message.textContent = "Sign in as a customer to check out.";
            return;
        }

        var cart = getCart(user.id);
        if (!cart || cart.lines.length === 0) {
            message.textContent = "Your cart is empty. Add products before checkout.";
            return;
        }

        var lines = [];
        var requestedQuantities = new Map();
        var changed = previousLines.length !== cart.lines.length;
        for (var i = 0; i < cart.lines.length; i++) {
            var line = cart.lines[i];
            var product = getProductById(line.productId);
            if (!product) {
                message.textContent = "A product is unavailable. Return to your cart.";
                return;
            }

            var quantity = line.quantity;
            if (!Number.isInteger(quantity) || quantity < 1) {
                message.textContent = product.name + " must have a whole-number quantity greater than zero.";
                return;
            }
            if (!Number.isInteger(product.stock) || product.stock < 0) {
                message.textContent = product.name + " has invalid stock. Contact the store administrator.";
                return;
            }

            var requestedQuantity = (requestedQuantities.get(product.id) || 0) + quantity;
            if (requestedQuantity > product.stock) {
                message.textContent = product.name + " has only " + product.stock +
                    " available in total. Reduce the quantity in your cart.";
                return;
            }
            requestedQuantities.set(product.id, requestedQuantity);

            var old = previousLines[i];
            if (!old || old.productId !== product.id || old.unitPrice !== product.price || old.quantity !== quantity) {
                changed = true;
            }

            lines.push({
                productId: product.id,
                name: product.name,
                unitPrice: product.price,
                quantity: quantity
            });
        }

        var amount = getCartTotal(user.id);
        showLines(summary, lines);
        total.textContent = money(amount);
        reviewedLines = lines;
        button.disabled = false;

        if (changed && previousLines.length > 0) {
            message.textContent = "Your cart changed. Review the updated items and total again.";
        } else if (submit && !changed) {
            placeOrder(cart, lines, amount);
        }
    } catch (error) {
        button.disabled = true;
        summary.textContent = "";
        message.textContent = "Could not read your cart. Refresh the page to try again.";
    }
}

function placeOrder(cart, lines, amount) {
    button.disabled = true;
    var order = {
        id: Date.now(),
        customerId: cart.customerId,
        date: new Date().toISOString(),
        status: "pending",
        lines: lines,
        total: amount
    };

    var savedLines = cart.lines;
    store.orders.push(order);
    cart.lines = [];

    try {
        saveStore();
    } catch (error) {
        store.orders.pop();
        cart.lines = savedLines;
        button.disabled = false;
        message.textContent = "Could not save your order. Your cart is still available. Try again.";
        return;
    }

    message.textContent = "Order #" + order.id + " placed. Status: Pending.";
}

button.addEventListener("click", function () {
    showCheckout(true);
});

window.addEventListener("pageshow", function () {
    showCheckout();
});

window.addEventListener("storage", function () {
    showCheckout();
});
