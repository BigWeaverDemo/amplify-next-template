"use strict";

const { describe, it, before } = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const {
  registerMock,
  loadTsModule,
} = require("../../helpers/ts-loader");

const ROOT_DIR = path.resolve(__dirname, "..", "..", "..");
const DATA_RESOURCE_PATH = path.join(
  ROOT_DIR,
  "amplify",
  "data",
  "resource.ts"
);

describe("Amplify data resource (amplify/data/resource.ts)", () => {
  let schemaCalls = [];
  let modelCalls = [];
  let stringCalls = [];
  let authorizationCalls = [];
  let defineDataCalls = [];
  let dataModule;

  before(() => {
    schemaCalls = [];
    modelCalls = [];
    stringCalls = [];
    authorizationCalls = [];
    defineDataCalls = [];

    const mockAuthResult = { _type: "authorized-model" };

    const mockAuthorization = function (fn) {
      authorizationCalls.push(fn);
      return mockAuthResult;
    };

    const mockModel = function (fields) {
      modelCalls.push(fields);
      return { authorization: mockAuthorization };
    };

    const mockString = function () {
      stringCalls.push(true);
      return "mock-string-field";
    };

    const mockSchema = function (definition) {
      schemaCalls.push(definition);
      return definition;
    };

    registerMock("@aws-amplify/backend", {
      a: {
        schema: mockSchema,
        model: mockModel,
        string: mockString,
      },
      defineData: function defineData(config) {
        defineDataCalls.push(config);
        return config;
      },
    });

    dataModule = loadTsModule(DATA_RESOURCE_PATH, ROOT_DIR);
  });

  it("defines a schema using a.schema()", () => {
    assert.equal(schemaCalls.length, 1, "a.schema should be called once");
  });

  it("defines a Todo model with a content field", () => {
    assert.equal(modelCalls.length, 1, "a.model should be called once");
    assert.ok(
      modelCalls[0].content !== undefined,
      "model should have a content field"
    );
    assert.equal(stringCalls.length > 0, true, "a.string should be called");
    assert.equal(
      modelCalls[0].content,
      "mock-string-field",
      "content field should be a string type"
    );
  });

  it("passes the Todo model in the schema definition", () => {
    const schemaDef = schemaCalls[0];
    assert.ok(schemaDef.Todo, "schema definition should include a Todo key");
  });

  it("sets authorization on the Todo model", () => {
    assert.equal(
      authorizationCalls.length,
      1,
      "authorization should be called once"
    );
    assert.equal(
      typeof authorizationCalls[0],
      "function",
      "authorization should receive a callback function"
    );
  });

  it("calls defineData with the schema", () => {
    assert.equal(
      defineDataCalls.length,
      1,
      "defineData should be called once"
    );
    assert.ok(
      defineDataCalls[0].schema,
      "defineData config should include schema"
    );
  });

  it("configures apiKey as the default authorization mode", () => {
    const config = defineDataCalls[0];
    assert.equal(
      config.authorizationModes.defaultAuthorizationMode,
      "apiKey",
      "defaultAuthorizationMode should be 'apiKey'"
    );
  });

  it("configures the API key to expire in 30 days", () => {
    const config = defineDataCalls[0];
    assert.equal(
      config.authorizationModes.apiKeyAuthorizationMode.expiresInDays,
      30,
      "API key should expire in 30 days"
    );
  });

  it("exports the data configuration", () => {
    assert.ok(dataModule.data, "module should export data");
  });
});
