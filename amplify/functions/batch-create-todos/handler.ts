import type { Schema } from "../../data/resource";

/**
 * Lambda handler for batch creating Todo items
 * Demonstrates batch operations with validation and pipeline processing
 */
export const handler: Schema["batchCreateTodos"]["functionHandler"] = async (
  event
) => {
  const { todos } = event.arguments;

  if (!todos || todos.length === 0) {
    return {
      success: false,
      createdCount: 0,
      failedCount: 0,
      createdTodos: [],
      errors: ["No todos provided for batch creation"],
    };
  }

  const createdTodos: Array<{
    id: string;
    content: string;
    priority: string;
    createdAt: string;
  }> = [];
  const errors: string[] = [];

  // Pipeline Step 1: Validate all todos
  const validatedTodos = todos.filter((todo, index) => {
    if (!todo.content || todo.content.trim() === "") {
      errors.push(`Todo at index ${index} has empty content`);
      return false;
    }
    if (todo.content.length > 500) {
      errors.push(`Todo at index ${index} exceeds max content length of 500 characters`);
      return false;
    }
    return true;
  });

  // Pipeline Step 2: Enrich and process todos
  for (const todo of validatedTodos) {
    // Pipeline Step 3: Generate unique ID and metadata
    const createdTodo = {
      id: generateTodoId(),
      content: todo.content.trim(),
      priority: normalizePriority(todo.priority),
      createdAt: new Date().toISOString(),
    };

    // Pipeline Step 4: Simulate database write (in real implementation, would use DynamoDB)
    try {
      await simulateDatabaseWrite(createdTodo);
      createdTodos.push(createdTodo);
    } catch (error) {
      errors.push(`Failed to create todo: ${todo.content.substring(0, 50)}...`);
    }
  }

  return {
    success: errors.length === 0,
    createdCount: createdTodos.length,
    failedCount: todos.length - createdTodos.length,
    createdTodos,
    errors: errors.length > 0 ? errors : [],
  };
};

function generateTodoId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `TODO-${timestamp}-${randomPart}`;
}

function normalizePriority(priority?: string): string {
  const validPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
  const normalized = (priority || "MEDIUM").toUpperCase();
  return validPriorities.includes(normalized) ? normalized : "MEDIUM";
}

async function simulateDatabaseWrite(todo: {
  id: string;
  content: string;
  priority: string;
  createdAt: string;
}): Promise<void> {
  // Simulate async database operation
  await new Promise((resolve) => setTimeout(resolve, 10));
  // Simulate 99% success rate
  if (Math.random() < 0.01) {
    throw new Error("Database write failed");
  }
}
