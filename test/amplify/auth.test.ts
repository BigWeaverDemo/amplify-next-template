import { describe, test, expect } from "bun:test";
import { defineAuthCalls } from "../setup";
import { auth } from "../../amplify/auth/resource";

describe("amplify/auth/resource", () => {
  test("auth export is defined", () => {
    expect(auth).toBeDefined();
  });

  test("auth is the result of defineAuth", () => {
    expect((auth as any)._type).toBe("auth");
  });

  test("defineAuth was called with loginWith.email set to true", () => {
    const authCall = defineAuthCalls.find(
      (args) => args[0]?.loginWith?.email === true
    );
    expect(authCall).toBeDefined();
    expect(authCall![0].loginWith.email).toBe(true);
  });

  test("defineAuth was called exactly once for auth resource", () => {
    const authCalls = defineAuthCalls.filter(
      (args) => args[0]?.loginWith?.email === true
    );
    expect(authCalls.length).toBe(1);
  });
});
