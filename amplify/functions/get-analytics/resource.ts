import { defineFunction } from "@aws-amplify/backend";

export const getAnalytics = defineFunction({
  name: "get-analytics",
  entry: "./handler.ts",
});
