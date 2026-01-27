/**
 * Type definitions for custom Lambda resolvers
 * These types can be imported and used in client-side code for type safety
 */

// Order Processing Types
export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface ShippingAddress {
  street: string;
  city: string;
  zipCode: string;
  country: string;
}

export interface OrderResult {
  orderId: string | null;
  status: "CONFIRMED" | "FAILED" | "PAYMENT_PENDING";
  message: string;
  totalAmount: number;
  processedAt: string;
}

export interface ProcessOrderInput {
  items: OrderItem[];
  customerId: string;
  shippingAddress: ShippingAddress;
}

// Analytics Types
export type MetricType = "REVENUE" | "ORDERS" | "USERS" | "CONVERSION_RATE";
export type TrendType = "UP" | "DOWN" | "NEUTRAL";

export interface AnalyticsDataPoint {
  date: string;
  value: number;
}

export interface AnalyticsResult {
  metricType: MetricType;
  value: number;
  trend: TrendType;
  percentageChange: number;
  dataPoints: AnalyticsDataPoint[];
  generatedAt: string;
}

export interface GetAnalyticsInput {
  startDate: string;
  endDate: string;
  metricType: MetricType;
}

// Batch Todo Types
export type TodoPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface TodoInput {
  content: string;
  priority?: TodoPriority;
}

export interface CreatedTodo {
  id: string;
  content: string;
  priority: TodoPriority;
  createdAt: string;
}

export interface BatchCreateResult {
  success: boolean;
  createdCount: number;
  failedCount: number;
  createdTodos: CreatedTodo[];
  errors: string[];
}

export interface BatchCreateTodosInput {
  todos: TodoInput[];
}
