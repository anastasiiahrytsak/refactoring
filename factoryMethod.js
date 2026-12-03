class Order {
  constructor(orderId, customer, discountPercent = 0.0) {
    this.orderId = orderId;
    this.customer = customer;
    this.discountPercent = discountPercent;
    this.items = [];
    this.createdAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
  }

  addItem(name, price, quantity = 1) {
    this.items.push({ name, price, qty: quantity });
  }

  getSubtotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  getTotal() {
    const subtotal = this.getSubtotal();
    return Number((subtotal * (1 - this.discountPercent / 100)).toFixed(2));
  }
}

class InvoiceManager {
  exportInvoice(order, exportType) {
    const type = exportType.toUpperCase();

    if (type === "TXT") {
      const lines = [
        "========================================",
        `ФІСКАЛЬНИЙ ЧЕК #${order.orderId}`,
        `Клієнт: ${order.customer}`,
        `Час: ${order.createdAt}`,
        "----------------------------------------"
      ];

      for (const item of order.items) {
        const itemTotal = (item.price * item.qty).toFixed(2);
        lines.push(`${item.name} x${item.qty} = ${itemTotal} грн`);
      }

      lines.push("----------------------------------------");
      lines.push(`Сума: ${order.getSubtotal().toFixed(2)} грн`);
      if (order.discountPercent > 0) {
        lines.push(`Знижка: ${order.discountPercent}%`);
      }
      lines.push(`ДО ОПЛАТИ: ${order.getTotal().toFixed(2)} грн`);
      lines.push("========================================");
      return lines.join("\n");

    } else if (type === "JSON") {
      const payload = {
        document: "INVOICE",
        invoice_number: order.orderId,
        client: order.customer,
        timestamp: order.createdAt,
        lines: order.items,
        pricing: {
          subtotal: order.getSubtotal(),
          discount_rate: order.discountPercent,
          final_amount: order.getTotal()
        }
      };
      return JSON.stringify(payload, null, 2);

    } else if (type === "HTML") {
      const rows = order.items
        .map(i => `<tr><td>${i.name}</td><td>${i.qty}</td><td>${(i.price * i.qty).toFixed(2)} грн</td></tr>`)
        .join("");

      return `<div style='border:1px solid #333; padding:12px; width:340px;'>
  <h3>Рахунок #${order.orderId}</h3>
  <p>Клієнт: ${order.customer}</p>
  <table border='1' width='100%'>
    <tr><th>Товар</th><th>К-сть</th><th>Сума</th></tr>
    ${rows}
  </table>
  <p><b>Всього до сплати: ${order.getTotal().toFixed(2)} грн</b></p>
</div>`;

    } else {
      throw new Error(`Невідомий формат вивантаження: ${exportType}`);
    }
  }
}

const order = new Order(101, "Олександр", 10.0);
order.addItem("Холодильник", 14500.0, 1);
order.addItem("Набір посуду", 420.0, 2);
order.addItem("Coca-Cola", 45.0, 5);

const manager = new InvoiceManager();
console.log("--- 1. ТЕКСТОВИЙ ЧЕК ---");
console.log(manager.exportInvoice(order, "TXT"));
console.log("\n--- 2. JSON ФОРМАТ ---");
console.log(manager.exportInvoice(order, "JSON"));
console.log("\n--- 3. HTML ФОРМАТ ---");
console.log(manager.exportInvoice(order, "HTML"));
