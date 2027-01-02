export function money(price) {
    return "USD " + (price / 100).toFixed(2);
}

export function showLines(parent, lines) {
    lines.forEach(function (line) {
        var row = document.createElement("p");
        row.textContent = line.name + " — " + line.quantity + " × " + money(line.unitPrice)
            + " = " + money(line.quantity * line.unitPrice);
        parent.appendChild(row);
    });
}
