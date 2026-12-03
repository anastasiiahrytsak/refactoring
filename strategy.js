class ShippingStrategy {
  calculate(weightKg, distanceKm) {
    throw new Error("Метод calculate() повинен бути реалізований підкласом!");
  }
}

class PickupStrategy extends ShippingStrategy {
  calculate(weightKg, distanceKm) {
    return 0.0;
  }
}

class CourierStrategy extends ShippingStrategy {
  calculate(weightKg, distanceKm) {
    const baseFee = 70.0;
    const distanceFee = distanceKm * 5.0;
    const weightFee = weightKg * 2.5;
    return Number((baseFee + distanceFee + weightFee).toFixed(2));
  }
}

class ExpressDeliveryStrategy extends ShippingStrategy {
  calculate(weightKg, distanceKm) {
    const baseFee = 150.0;
    let cost = baseFee + (distanceKm * 10.0);
    if (weightKg > 5.0) {
      cost *= 1.3;
    }
    return Number(cost.toFixed(2));
  }
}

class PostMachineStrategy extends ShippingStrategy {
  calculate(weightKg, distanceKm) {
    if (weightKg > 10.0) {
      throw new Error("Посилка занадто важка для комірки поштомату (макс. 10 кг)!");
    }
    return 50.00;
  }
}

class OrderShippingContext {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  calculateDeliveryCost(weightKg, distanceKm) {
    return this.strategy.calculate(weightKg, distanceKm);
  }
}

const weight = 6.0;
const distance = 15.0;

const context = new OrderShippingContext(new CourierStrategy());
console.log(`1. Кур'єрська доставка: ${context.calculateDeliveryCost(weight, distance).toFixed(2)} грн`);

context.setStrategy(new ExpressDeliveryStrategy());
console.log(`2. Експрес доставка: ${context.calculateDeliveryCost(weight, distance).toFixed(2)} грн`);

context.setStrategy(new PickupStrategy());
console.log(`3. Самовивіз: ${context.calculateDeliveryCost(weight, distance).toFixed(2)} грн`);

context.setStrategy(new PostMachineStrategy());
console.log(`4. Поштомат (6 кг): ${context.calculateDeliveryCost(weight, distance).toFixed(2)} грн`);

try {
  context.calculateDeliveryCost(12.0, distance);
} catch (err) {
  console.log(`5. Перевірка ліміту поштомату: ${err.message}`);
}
