import { describe, it, mock, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, "../..");
const authResourcePath = resolve(projectRoot, "amplify/auth/resource.ts");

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

describe("amplify/auth/resource", () => {
  let importCounter = 0;

  beforeEach(() => {
    ensureAmplifyStub();
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it("should export auth and call defineAuth with email login enabled", async () => {
    let defineAuthArgs: unknown[] = [];

    mock.module("@aws-amplify/backend", {
      namedExports: {
        defineAuth: (...args: unknown[]) => {
          defineAuthArgs = args;
          return { kind: "auth", config: args[0] };
        },
      },
    });

    importCounter++;
    const mod = await import(
      pathToFileURL(authResourcePath).href + "?t=" + importCounter
    );

    // Verify auth export exists
    assert.ok(mod.auth, "auth export should exist");

    // Verify defineAuth was called with correct args
    assert.equal(
      defineAuthArgs.length,
      1,
      "defineAuth should be called with one argument"
    );

    const config = defineAuthArgs[0] as { loginWith: { email: boolean } };
    assert.deepStrictEqual(config, {
      loginWith: {
        email: true,
      },
    });
  });
});
