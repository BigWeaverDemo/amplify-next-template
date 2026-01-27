import { defineFunction } from "@aws-amplify/backend";

export const batchCreateTodos = defineFunction({
  name: "batch-create-todos",
  entry: "./handler.ts",
});
