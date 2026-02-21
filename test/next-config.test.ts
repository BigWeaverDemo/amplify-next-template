import { describe, test, expect } from "bun:test";

const nextConfig = require("../next.config.js");

describe("next.config.js", () => {
  test("exports an object", () => {
    expect(typeof nextConfig).toBe("object");
    expect(nextConfig).not.toBeNull();
  });

  test("exported object is empty (no custom config keys)", () => {
    expect(Object.keys(nextConfig).length).toBe(0);
  });
});
