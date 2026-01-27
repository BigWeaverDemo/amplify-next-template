"use client";

import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import "./../app/app.css";
import { Amplify } from "aws-amplify";
import outputs from "@/amplify_outputs.json";
import "@aws-amplify/ui-react/styles.css";
import { AuthProviderSelector } from "./components/AuthProviderSelector";
import { useAuth } from "./hooks/useAuth";

Amplify.configure(outputs);

const client = generateClient<Schema>();

export default function App() {
  const [todos, setTodos] = useState<Array<Schema["Todo"]["type"]>>([]);
  const {
    isAuthenticated,
    isLoading,
    userAttributes,
    signOut,
  } = useAuth();

  function listTodos() {
    client.models.Todo.observeQuery().subscribe({
      next: (data) => setTodos([...data.items]),
    });
  }

  useEffect(() => {
    if (isAuthenticated) {
      listTodos();
    }
  }, [isAuthenticated]);

  function createTodo() {
    client.models.Todo.create({
      content: window.prompt("Todo content"),
    });
  }

  if (isLoading) {
    return (
      <main>
        <div className="loading-container">
          <p>Loading...</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main>
        <h1>Welcome to My Todos</h1>
        <p>Please sign in to continue</p>
        <AuthProviderSelector
          isAuthenticated={false}
        />
        <div className="info-section">
          <p>
            Sign in using your preferred identity provider to access your todos.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="header">
        <h1>My todos</h1>
        <div className="user-info">
          {userAttributes?.email && (
            <span className="user-email">
              {userAttributes.name || userAttributes.email}
            </span>
          )}
          <AuthProviderSelector
            isAuthenticated={true}
            onSignOut={signOut}
          />
        </div>
      </div>
      <button onClick={createTodo}>+ new</button>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>{todo.content}</li>
        ))}
      </ul>
      <div>
        🥳 App successfully hosted. Try creating a new todo.
        <br />
        <a href="https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/">
          Review next steps of this tutorial.
        </a>
      </div>
    </main>
  );
}
