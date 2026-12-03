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

class InvoiceExporter {
  export(order) {
    throw new Error("Метод export() повинен бути реалізований підкласом!");
  }
}

class TextInvoiceExporter extends InvoiceExporter {
  export(order) {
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
  }
}

class JsonInvoiceExporter extends InvoiceExporter {
  export(order) {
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
  }
}

class HtmlInvoiceExporter extends InvoiceExporter {
  export(order) {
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
  }
}

class MarkdownInvoiceExporter extends InvoiceExporter {
  export(order) {
    const lines = [
      `# Чек #${order.orderId}`,
      `**Клієнт:** ${order.customer}`,
      `**Дата:** ${order.createdAt}\n`,
      "| Товар | К-сть | Ціна |",
      "| :--- | :--- | :--- |"
    ];

    for (const item of order.items) {
      const itemCost = (item.price * item.qty).toFixed(2);
      lines.push(`| ${item.name} | ${item.qty} | ${itemCost} грн |`);
    }

    lines.push(`\n**Разом до оплати:** ${order.getTotal().toFixed(2)} грн`);
    return lines.join("\n");
  }
}

class InvoiceProcessingService {
  createExporter() {
    throw new Error("Фабричний метод createExporter() повинен бути реалізований підкласом!");
  }

  processAndPrint(order) {
    console.log(`\n>>> [LOG] Обробка замовлення #${order.orderId}...`);
    const exporter = this.createExporter();
    const result = exporter.export(order);
    console.log(result);
  }
}

class FastPosTerminalService extends InvoiceProcessingService {
  createExporter() {
    return new TextInvoiceExporter();
  }
}

class ApiIntegrationService extends InvoiceProcessingService {
  createExporter() {
    return new JsonInvoiceExporter();
  }
}

class EmailNotificationService extends InvoiceProcessingService {
  createExporter() {
    return new HtmlInvoiceExporter();
  }
}

class MarkdownExportService extends InvoiceProcessingService {
  createExporter() {
    return new MarkdownInvoiceExporter();
  }
}

const order = new Order(505, "Олександр", 15.0);
order.addItem("Холодильник", 22000.0, 1);
order.addItem("Набір посуду", 450.0, 2);

new FastPosTerminalService().processAndPrint(order);
new ApiIntegrationService().processAndPrint(order);
new EmailNotificationService().processAndPrint(order);
new MarkdownExportService().processAndPrint(order);
