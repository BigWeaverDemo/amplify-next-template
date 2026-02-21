import { describe, test, expect } from "bun:test";
import { defineDataCalls } from "../setup";
import { data } from "../../amplify/data/resource";

describe("amplify/data/resource", () => {
  test("data export is defined", () => {
    expect(data).toBeDefined();
  });

  test("data is the result of defineData", () => {
    expect((data as any)._type).toBe("data");
  });

  test("defineData was called with a config containing schema", () => {
    const dataCall = defineDataCalls.find((args) => args[0]?.schema != null);
    expect(dataCall).toBeDefined();
    expect(dataCall![0].schema).toBeDefined();
  });

  test("defineData was called with authorizationModes", () => {
    const dataCall = defineDataCalls.find(
      (args) => args[0]?.authorizationModes != null
    );
    expect(dataCall).toBeDefined();
  });

  test("defaultAuthorizationMode is apiKey", () => {
    const dataCall = defineDataCalls.find(
      (args) => args[0]?.authorizationModes != null
    );
    expect(dataCall![0].authorizationModes.defaultAuthorizationMode).toBe(
      "apiKey"
    );
  });

  test("apiKeyAuthorizationMode.expiresInDays is 30", () => {
    const dataCall = defineDataCalls.find(
      (args) => args[0]?.authorizationModes != null
    );
    expect(
      dataCall![0].authorizationModes.apiKeyAuthorizationMode.expiresInDays
    ).toBe(30);
  });
});
