import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource.js';
import { data, processOrder, getAnalytics, batchCreateTodos } from './data/resource.js';

/**
 * Amplify Backend Definition
 * 
 * This backend includes:
 * - Authentication with email login
 * - Data API with custom Lambda resolvers
 * - Custom queries and mutations with pipeline logic
 */
const backend = defineBackend({
  auth,
  data,
  processOrder,
  getAnalytics,
  batchCreateTodos,
});

export default backend;

