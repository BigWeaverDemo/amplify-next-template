import { describe, test, expect } from "bun:test";
import App from "../../app/page";

/**
 * Recursively search the JSX tree for a node matching the predicate.
 * The mock JSX returns { type, props, key } objects where props.children
 * contains nested elements (single child or array).
 */
function findInTree(
  node: any,
  predicate: (n: any) => boolean
): any | undefined {
  if (node == null || typeof node !== "object") return undefined;
  if (predicate(node)) return node;

  const children = node.props?.children;
  if (Array.isArray(children)) {
    for (const child of children) {
      const found = findInTree(child, predicate);
      if (found) return found;
    }
  } else if (children != null && typeof children === "object") {
    return findInTree(children, predicate);
  }

  return undefined;
}

/**
 * Recursively collect all text content from the JSX tree.
 */
function collectText(node: any): string {
  if (node == null) return "";
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(collectText).join("");
  if (typeof node === "object" && node.props) {
    return collectText(node.props.children);
  }
  return "";
}

describe("app/page (App component)", () => {
  const result = App();

  test("App is a function", () => {
    expect(typeof App).toBe("function");
  });

  test("App() returns a JSX structure with type and props", () => {
    expect(result).toBeDefined();
    expect(result.type).toBeDefined();
    expect(result.props).toBeDefined();
  });

  test("root element type is 'main'", () => {
    expect(result.type).toBe("main");
  });

  test("rendered output contains an h1 with 'My todos'", () => {
    const h1 = findInTree(
      result,
      (n) => n.type === "h1"
    );
    expect(h1).toBeDefined();
    const text = collectText(h1);
    expect(text).toContain("My todos");
  });

  test("rendered output contains a button with '+ new' text", () => {
    const button = findInTree(
      result,
      (n) => n.type === "button"
    );
    expect(button).toBeDefined();
    const text = collectText(button);
    expect(text).toContain("+ new");
  });

  test("rendered output contains a ul element", () => {
    const ul = findInTree(result, (n) => n.type === "ul");
    expect(ul).toBeDefined();
  });

  test("rendered output contains a link to Amplify docs", () => {
    const link = findInTree(
      result,
      (n) =>
        n.type === "a" &&
        n.props?.href?.includes("docs.amplify.aws")
    );
    expect(link).toBeDefined();
    expect(link.props.href).toBe(
      "https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/"
    );
  });
});
