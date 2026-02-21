import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const require = createRequire(import.meta.url);

describe("next.config.js", () => {
  it("should export a config object", () => {
    const configPath = resolve(__dirname, "../../next.config.js");
    const config = require(configPath);
    assert.ok(config !== null && config !== undefined, "config should be defined");
    assert.equal(typeof config, "object", "config should be an object");
  });

  it("should export an empty config object", () => {
    const configPath = resolve(__dirname, "../../next.config.js");
    const config = require(configPath);
    assert.deepStrictEqual(config, {}, "config should be an empty object");
  });
});
