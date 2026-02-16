"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "..", "..");
const PAGE_PATH = path.join(ROOT_DIR, "app", "page.tsx");

describe("App component (app/page.tsx)", () => {
  const source = fs.readFileSync(PAGE_PATH, "utf8");

  describe("component structure", () => {
    it("is a client component", () => {
      assert.ok(
        source.trimStart().startsWith('"use client"'),
        'should start with "use client" directive'
      );
    });

    it("exports a default App function", () => {
      assert.ok(
        source.includes("export default function App"),
        "should export default App function"
      );
    });
  });

  describe("todo list UI rendering", () => {
    it("renders a heading with 'My todos'", () => {
      assert.ok(
        source.includes("<h1>My todos</h1>"),
        "should render <h1>My todos</h1>"
      );
    });

    it("renders a '+ new' button", () => {
      const buttonMatch = source.match(/<button[^>]*>([^<]*)<\/button>/);
      assert.ok(buttonMatch, "should have a button element");
      assert.equal(buttonMatch[1], "+ new", "button text should be '+ new'");
    });

    it("renders a <ul> element for the todo list", () => {
      assert.ok(source.includes("<ul>"), "should have a <ul> element");
    });

    it("renders the success message", () => {
      assert.ok(
        source.includes("App successfully hosted"),
        "should display success message"
      );
    });

    it("renders a link to the tutorial documentation", () => {
      assert.ok(
        source.includes(
          "https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/"
        ),
        "should include tutorial link"
      );
      assert.ok(
        source.includes("Review next steps of this tutorial"),
        "should include link text"
      );
    });
  });

  describe("createTodo function interaction", () => {
    it("defines a createTodo function", () => {
      assert.ok(
        source.includes("function createTodo()"),
        "should define createTodo function"
      );
    });

    it("calls window.prompt for todo content", () => {
      assert.ok(
        source.includes('window.prompt("Todo content")'),
        "createTodo should call window.prompt with 'Todo content'"
      );
    });

    it("wires the createTodo function to the button onClick", () => {
      assert.ok(
        source.includes("onClick={createTodo}"),
        "button should have onClick={createTodo}"
      );
    });

    it("calls client.models.Todo.create with the prompt result", () => {
      // Verify the create call pattern
      const createMatch = source.match(
        /client\.models\.Todo\.create\(\{[\s\S]*?content:\s*window\.prompt/
      );
      assert.ok(
        createMatch,
        "should call client.models.Todo.create with content from prompt"
      );
    });
  });

  describe("todo list data subscription", () => {
    it("uses useState to manage todos state", () => {
      assert.ok(
        source.includes("useState"),
        "should use useState hook"
      );
      assert.ok(
        source.includes("const [todos, setTodos]"),
        "should destructure todos and setTodos"
      );
    });

    it("subscribes to todo data via observeQuery", () => {
      assert.ok(
        source.includes("client.models.Todo.observeQuery()"),
        "should call observeQuery on Todo model"
      );
      assert.ok(
        source.includes(".subscribe("),
        "should subscribe to the observable"
      );
    });

    it("calls listTodos in useEffect on mount", () => {
      assert.ok(
        source.includes("useEffect"),
        "should use useEffect hook"
      );
      // Check for empty dependency array (mount-only effect)
      const effectMatch = source.match(
        /useEffect\(\s*\(\)\s*=>\s*\{[\s\S]*?listTodos\(\)[\s\S]*?\},\s*\[\s*\]\)/
      );
      assert.ok(
        effectMatch,
        "useEffect should call listTodos with empty dependency array"
      );
    });

    it("maps todos to list items displaying content", () => {
      assert.ok(
        source.includes("todos.map"),
        "should map over todos array"
      );
      const liMatch = source.match(/<li\s+key=\{todo\.id\}>\{todo\.content\}/);
      assert.ok(
        liMatch,
        "should render <li> with todo.id as key and todo.content as text"
      );
    });

    it("updates todos state from subscription data", () => {
      assert.ok(
        source.includes("setTodos([...data.items])"),
        "should call setTodos with data.items from subscription"
      );
    });
  });

  describe("AWS Amplify integration", () => {
    it("imports generateClient from aws-amplify/data", () => {
      assert.ok(
        source.includes('import { generateClient } from "aws-amplify/data"'),
        "should import generateClient from aws-amplify/data"
      );
    });

    it("imports Schema type from amplify data resource", () => {
      assert.ok(
        source.includes('import type { Schema } from "@/amplify/data/resource"'),
        "should import Schema type"
      );
    });

    it("configures Amplify with outputs", () => {
      assert.ok(
        source.includes("Amplify.configure(outputs)"),
        "should call Amplify.configure with outputs"
      );
    });

    it("creates a typed data client", () => {
      assert.ok(
        source.includes("generateClient<Schema>()"),
        "should call generateClient with Schema type parameter"
      );
    });
  });
});
