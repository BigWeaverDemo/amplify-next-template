"use strict";

const { describe, it, before, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const {
  registerMock,
  clearMocks,
  loadTsModule,
} = require("../../helpers/ts-loader");

const ROOT_DIR = path.resolve(__dirname, "..", "..", "..");
const AUTH_RESOURCE_PATH = path.join(ROOT_DIR, "amplify", "auth", "resource.ts");

describe("Amplify auth resource (amplify/auth/resource.ts)", () => {
  let defineAuthCalls = [];
  let authModule;

  before(() => {
    defineAuthCalls = [];

    registerMock("@aws-amplify/backend", {
      defineAuth: function defineAuth(config) {
        defineAuthCalls.push(config);
        return config;
      },
    });

    authModule = loadTsModule(AUTH_RESOURCE_PATH, ROOT_DIR);
  });

  afterEach(() => {
    // Calls are captured once at module load, so no cleanup needed per test
  });

  it("calls defineAuth to configure authentication", () => {
    assert.equal(defineAuthCalls.length, 1, "defineAuth should be called once");
  });

  it("configures email as the login mechanism", () => {
    const config = defineAuthCalls[0];
    assert.ok(config.loginWith, "config should have loginWith property");
    assert.equal(
      config.loginWith.email,
      true,
      "email should be true in loginWith"
    );
  });

  it("exports the auth configuration", () => {
    assert.ok(authModule.auth, "module should export auth");
    assert.deepStrictEqual(authModule.auth, defineAuthCalls[0]);
  });
});
