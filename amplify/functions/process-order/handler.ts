import type { Schema } from "../../data/resource";

/**
 * Lambda handler for processing orders with pipeline logic
 * This handler demonstrates multi-step order processing including validation,
 * calculation, and status updates
 */
export const handler: Schema["processOrder"]["functionHandler"] = async (
  event
) => {
  const { items, customerId, shippingAddress } = event.arguments;

  // Step 1: Validate the order
  const validationResult = validateOrder(items, customerId, shippingAddress);
  if (!validationResult.valid) {
    return {
      orderId: null,
      status: "FAILED",
      message: validationResult.message,
      totalAmount: 0,
      processedAt: new Date().toISOString(),
    };
  }

  // Step 2: Calculate totals (simulating business logic)
  const totalAmount = calculateOrderTotal(items);

  // Step 3: Generate order ID (in real scenario, this would create a DB record)
  const orderId = generateOrderId();

  // Step 4: Process payment (simulated)
  const paymentStatus = await processPayment(totalAmount);

  // Step 5: Return the processed order result
  return {
    orderId,
    status: paymentStatus ? "CONFIRMED" : "PAYMENT_PENDING",
    message: paymentStatus
      ? "Order processed successfully"
      : "Payment processing in progress",
    totalAmount,
    processedAt: new Date().toISOString(),
  };
};

interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

interface ShippingAddress {
  street: string;
  city: string;
  zipCode: string;
  country: string;
}

function validateOrder(
  items: OrderItem[],
  customerId: string,
  shippingAddress: ShippingAddress
): { valid: boolean; message: string } {
  if (!customerId || customerId.trim() === "") {
    return { valid: false, message: "Customer ID is required" };
  }

  if (!items || items.length === 0) {
    return { valid: false, message: "Order must contain at least one item" };
  }

  for (const item of items) {
    if (!item.productId || item.quantity <= 0 || item.price < 0) {
      return {
        valid: false,
        message: "Invalid item data: all items must have valid productId, quantity > 0, and price >= 0",
      };
    }
  }

  if (
    !shippingAddress ||
    !shippingAddress.street ||
    !shippingAddress.city ||
    !shippingAddress.zipCode ||
    !shippingAddress.country
  ) {
    return { valid: false, message: "Complete shipping address is required" };
  }

  return { valid: true, message: "Validation passed" };
}

function calculateOrderTotal(items: OrderItem[]): number {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.1; // 10% tax
  const shipping = subtotal > 100 ? 0 : 9.99; // Free shipping over $100
  return Math.round((subtotal + tax + shipping) * 100) / 100;
}

function generateOrderId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `ORD-${timestamp}-${randomPart}`.toUpperCase();
}

async function processPayment(amount: number): Promise<boolean> {
  // Simulate async payment processing
  await new Promise((resolve) => setTimeout(resolve, 100));
  // Simulate 95% success rate
  return Math.random() > 0.05;
}
