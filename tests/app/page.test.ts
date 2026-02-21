import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pagePath = resolve(__dirname, "../../app/page.tsx");

describe("app/page.tsx", () => {
  const content = readFileSync(pagePath, "utf-8");

  it("should start with 'use client' directive", () => {
    assert.match(content.trim(), /^["']use client["']/, "file should start with 'use client' directive");
  });

  it("should import useState and useEffect from react", () => {
    assert.match(
      content,
      /import\s*\{[^}]*useState[^}]*\}\s*from\s*["']react["']/,
      "should import useState from react"
    );
    assert.match(
      content,
      /import\s*\{[^}]*useEffect[^}]*\}\s*from\s*["']react["']/,
      "should import useEffect from react"
    );
  });

  it("should import generateClient from aws-amplify/data", () => {
    assert.match(
      content,
      /import\s*\{\s*generateClient\s*\}\s*from\s*["']aws-amplify\/data["']/,
      "should import generateClient"
    );
  });

  it("should import Amplify from aws-amplify", () => {
    assert.match(
      content,
      /import\s*\{\s*Amplify\s*\}\s*from\s*["']aws-amplify["']/,
      "should import Amplify"
    );
  });

  it("should import Schema type from amplify data resource", () => {
    assert.match(
      content,
      /import\s+type\s*\{\s*Schema\s*\}\s*from\s*["']@\/amplify\/data\/resource["']/,
      "should import Schema type"
    );
  });

  it("should import amplify_outputs.json", () => {
    assert.match(
      content,
      /import\s+outputs\s+from\s*["']@\/amplify_outputs\.json["']/,
      "should import amplify outputs config"
    );
  });

  it("should call Amplify.configure with outputs", () => {
    assert.match(
      content,
      /Amplify\.configure\(outputs\)/,
      "should call Amplify.configure(outputs)"
    );
  });

  it("should call generateClient with Schema type", () => {
    assert.match(
      content,
      /generateClient<Schema>\(\)/,
      "should call generateClient<Schema>()"
    );
  });

  it("should export a default function component", () => {
    assert.match(
      content,
      /export\s+default\s+function\s+App/,
      "should export default function App"
    );
  });

  it("should use observeQuery for listing todos", () => {
    assert.match(
      content,
      /observeQuery\(\)\.subscribe/,
      "should use observeQuery().subscribe() pattern"
    );
  });

  it("should have a createTodo function that uses window.prompt", () => {
    assert.match(content, /function\s+createTodo/, "should have createTodo function");
    assert.match(content, /window\.prompt/, "should use window.prompt");
  });

  it("should use client.models.Todo.create for creating todos", () => {
    assert.match(
      content,
      /client\.models\.Todo\.create/,
      "should call client.models.Todo.create"
    );
  });

  it("should render todo items using map", () => {
    assert.match(content, /todos\.map/, "should map over todos to render them");
  });

  it("should import UI React styles", () => {
    assert.match(
      content,
      /import\s*["']@aws-amplify\/ui-react\/styles\.css["']/,
      "should import Amplify UI React styles"
    );
  });
});
