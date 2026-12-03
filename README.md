1. Фабричний метод (Factory Method)

Виправлено розрахунок знижки в Order.getTotal(): додано відсутній знак мінуса (1 - this.discountPercent / 100), щоб знижка віднімалася від підсумкової суми, а не додавалася.
Замість одного гігантського if / else if у InvoiceManager.exportInvoice() з'явилася ієрархія експортерів і сервісів обробки:
Базовий контракт: InvoiceExporter з методом export(order).
Базовий творець: InvoiceProcessingService з фабричним методом createExporter() та спільною логікою processAndPrint(order).

2. Стратегія (Strategy)
Прибрано умовне гілкування if / else if за рядковим типом доставки ("PICKUP", "COURIER", "EXPRESS") з єдиного методу DeliveryCalculator.calculateCost().
Введено єдиний інтерфейс алгоритму: ShippingStrategy з методом calculate(weightKg, distanceKm).
Додано контекст виконання: OrderShippingContext приймає стратегію, дозволяє змінювати її «на льоту» через setStrategy(strategy) і делегує розрахунок у calculateDeliveryCost(weightKg, distanceKm).

3. Адаптер (Adapter)
Прибрано перевірки instanceof та конвертацію даних (переведення гривень у копійки і перевірку res.status === "SUCCESS") з методу CheckoutService.checkout().
Введено єдиний платіжний контракт: PaymentProcessor з методом pay(accountIdentifier, amount).
Узгоджено клієнтський код: CheckoutService тепер залежить лише від абстракції PaymentProcessor і викликає уніфікований метод pay().
