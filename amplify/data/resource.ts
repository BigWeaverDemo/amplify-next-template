import { type ClientSchema, a, defineData } from "@aws-amplify/backend";

// Import Lambda function definitions
import { processOrder } from "../functions/process-order/resource.js";
import { getAnalytics } from "../functions/get-analytics/resource.js";
import { batchCreateTodos } from "../functions/batch-create-todos/resource.js";

/*== CUSTOM TYPES ===========================================================
Custom types for Lambda resolver inputs and outputs
============================================================================*/

// Order-related types for the processOrder mutation
const OrderItem = a.customType({
  productId: a.string().required(),
  quantity: a.integer().required(),
  price: a.float().required(),
});

const ShippingAddress = a.customType({
  street: a.string().required(),
  city: a.string().required(),
  zipCode: a.string().required(),
  country: a.string().required(),
});

const OrderResult = a.customType({
  orderId: a.string(),
  status: a.string().required(),
  message: a.string().required(),
  totalAmount: a.float().required(),
  processedAt: a.string().required(),
});

// Analytics-related types for the getAnalytics query
const AnalyticsDataPoint = a.customType({
  date: a.string().required(),
  value: a.float().required(),
});

const AnalyticsResult = a.customType({
  metricType: a.string().required(),
  value: a.float().required(),
  trend: a.enum(["UP", "DOWN", "NEUTRAL"]),
  percentageChange: a.float().required(),
  dataPoints: a.ref("AnalyticsDataPoint").array(),
  generatedAt: a.string().required(),
});

// Batch Todo creation types
const TodoInput = a.customType({
  content: a.string().required(),
  priority: a.string(),
});

const CreatedTodo = a.customType({
  id: a.string().required(),
  content: a.string().required(),
  priority: a.string().required(),
  createdAt: a.string().required(),
});

const BatchCreateResult = a.customType({
  success: a.boolean().required(),
  createdCount: a.integer().required(),
  failedCount: a.integer().required(),
  createdTodos: a.ref("CreatedTodo").array(),
  errors: a.string().array(),
});

/*== SCHEMA DEFINITION ======================================================
The section below creates a Todo database table with a "content" field.
It also defines custom queries and mutations with Lambda resolvers.
============================================================================*/
const schema = a.schema({
  // Custom types must be defined within the schema
  OrderItem,
  ShippingAddress,
  OrderResult,
  AnalyticsDataPoint,
  AnalyticsResult,
  TodoInput,
  CreatedTodo,
  BatchCreateResult,

  // Base Todo model
  Todo: a
    .model({
      content: a.string(),
    })
    .authorization((allow) => [allow.publicApiKey()]),

  /*== CUSTOM QUERIES =========================================================
  Custom queries that utilize Lambda resolvers for complex data operations
  ==========================================================================*/

  /**
   * getAnalytics - Custom query for retrieving aggregated analytics data
   * Demonstrates Lambda resolver for read operations with date filtering
   */
  getAnalytics: a
    .query()
    .arguments({
      startDate: a.string().required(),
      endDate: a.string().required(),
      metricType: a.enum(["REVENUE", "ORDERS", "USERS", "CONVERSION_RATE"]),
    })
    .returns(a.ref("AnalyticsResult"))
    .handler(a.handler.function(getAnalytics))
    .authorization((allow) => [allow.publicApiKey()]),

  /*== CUSTOM MUTATIONS ======================================================
  Custom mutations that utilize Lambda resolvers with pipeline logic
  ==========================================================================*/

  /**
   * processOrder - Custom mutation with pipeline resolver logic
   * Implements multi-step order processing:
   * 1. Validate order items and customer data
   * 2. Calculate totals with tax and shipping
   * 3. Generate order ID
   * 4. Process payment
   * 5. Return order confirmation
   */
  processOrder: a
    .mutation()
    .arguments({
      items: a.ref("OrderItem").array().required(),
      customerId: a.string().required(),
      shippingAddress: a.ref("ShippingAddress").required(),
    })
    .returns(a.ref("OrderResult"))
    .handler(a.handler.function(processOrder))
    .authorization((allow) => [allow.publicApiKey()]),

  /**
   * batchCreateTodos - Custom mutation for batch operations
   * Implements pipeline processing for multiple items:
   * 1. Validate all todo items
   * 2. Enrich with metadata
   * 3. Batch write to database
   * 4. Return comprehensive result with success/failure counts
   */
  batchCreateTodos: a
    .mutation()
    .arguments({
      todos: a.ref("TodoInput").array().required(),
    })
    .returns(a.ref("BatchCreateResult"))
    .handler(a.handler.function(batchCreateTodos))
    .authorization((allow) => [allow.publicApiKey()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});

// Re-export Lambda function definitions for use in backend.ts
export { processOrder, getAnalytics, batchCreateTodos };

/*== STEP 2 ===============================================================
Go to your frontend source code. From your client-side code, generate a
Data client to make CRUDL requests to your table. (THIS SNIPPET WILL ONLY
WORK IN THE FRONTEND CODE FILE.)

Using JavaScript or Next.js React Server Components, Middleware, Server 
Actions or Pages Router? Review how to generate Data clients for those use
cases: https://docs.amplify.aws/gen2/build-a-backend/data/connect-to-API/
=========================================================================*/

/*
"use client"
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";

const client = generateClient<Schema>() // use this Data client for CRUDL requests

// Example: Using custom query
const { data: analytics } = await client.queries.getAnalytics({
  startDate: "2024-01-01",
  endDate: "2024-01-31",
  metricType: "REVENUE"
});

// Example: Using custom mutation with pipeline logic
const { data: orderResult } = await client.mutations.processOrder({
  items: [
    { productId: "PROD-001", quantity: 2, price: 29.99 }
  ],
  customerId: "CUST-123",
  shippingAddress: {
    street: "123 Main St",
    city: "Seattle",
    zipCode: "98101",
    country: "USA"
  }
});

// Example: Batch creating todos
const { data: batchResult } = await client.mutations.batchCreateTodos({
  todos: [
    { content: "First todo", priority: "HIGH" },
    { content: "Second todo", priority: "LOW" }
  ]
});
*/

/*== STEP 3 ===============================================================
Fetch records from the database and use them in your frontend component.
(THIS SNIPPET WILL ONLY WORK IN THE FRONTEND CODE FILE.)
=========================================================================*/

/* For example, in a React component, you can use this snippet in your
  function's RETURN statement */
// const { data: todos } = await client.models.Todo.list()

// return <ul>{todos.map(todo => <li key={todo.id}>{todo.content}</li>)}</ul>
