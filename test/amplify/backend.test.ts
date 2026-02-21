import { describe, test, expect } from "bun:test";
import { defineBackendCalls } from "../setup";

// Import backend module to trigger defineBackend call
import "../../amplify/backend";

describe("amplify/backend", () => {
  test("defineBackend was called", () => {
    expect(defineBackendCalls.length).toBeGreaterThan(0);
  });

  test("defineBackend was called with auth and data properties", () => {
    const backendCall = defineBackendCalls.find(
      (args) => args[0]?.auth != null && args[0]?.data != null
    );
    expect(backendCall).toBeDefined();
    expect(backendCall![0].auth).toBeDefined();
    expect(backendCall![0].data).toBeDefined();
  });
});
