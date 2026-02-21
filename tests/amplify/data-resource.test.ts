import { describe, it, mock, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, "../..");
const dataResourcePath = resolve(projectRoot, "amplify/data/resource.ts");

// Ensure a minimal stub exists for @aws-amplify/backend so mock.module
// can resolve the package specifier before replacing it with the mock.
function ensureAmplifyStub() {
  const stubDir = resolve(projectRoot, "node_modules/@aws-amplify/backend");
  if (!existsSync(resolve(stubDir, "package.json"))) {
    mkdirSync(stubDir, { recursive: true });
    writeFileSync(
      resolve(stubDir, "package.json"),
      '{"name":"@aws-amplify/backend","version":"0.0.0","type":"module","main":"index.js"}'
    );
    writeFileSync(
      resolve(stubDir, "index.js"),
      "export const a = {}; export function defineData() {} export function defineAuth() {} export function defineBackend() {} export const ClientSchema = {};"
    );
  }
}

describe("amplify/data/resource", () => {
  let importCounter = 0;

  beforeEach(() => {
    ensureAmplifyStub();
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it("should export data with correct defineData configuration and Todo schema", async () => {
    let defineDataArgs: unknown[] = [];
    let schemaBuilderArg: Record<string, unknown> | null = null;

    const mockModel = {
      authorization: () => mockModel,
    };

    mock.module("@aws-amplify/backend", {
      namedExports: {
        a: {
          schema: (schemaDefinition: Record<string, unknown>) => {
            schemaBuilderArg = schemaDefinition;
            return { __mockSchema: true };
          },
          model: (fields: Record<string, unknown>) => mockModel,
          string: () => "mock-string-field",
        },
        defineData: (...args: unknown[]) => {
          defineDataArgs = args;
          return { kind: "data", config: args[0] };
        },
        ClientSchema: {},
      },
    });

    importCounter++;
    const mod = await import(
      pathToFileURL(dataResourcePath).href + "?t=" + importCounter
    );

    // Verify data export exists
    assert.ok(mod.data, "data export should exist");

    // Verify defineData was called with correct args
    assert.equal(
      defineDataArgs.length,
      1,
      "defineData should be called with one argument"
    );

    const config = defineDataArgs[0] as {
      schema: unknown;
      authorizationModes: {
        defaultAuthorizationMode: string;
        apiKeyAuthorizationMode: { expiresInDays: number };
      };
    };

    assert.ok(config.schema, "config should include schema");
    assert.equal(
      config.authorizationModes.defaultAuthorizationMode,
      "apiKey",
      "default auth mode should be apiKey"
    );
    assert.equal(
      config.authorizationModes.apiKeyAuthorizationMode.expiresInDays,
      30,
      "API key should expire in 30 days"
    );

    // Verify Todo model was defined in the schema
    assert.ok(schemaBuilderArg, "schema builder should have been called");
    assert.ok(schemaBuilderArg!.Todo, "schema should contain a Todo model");
  });
});
