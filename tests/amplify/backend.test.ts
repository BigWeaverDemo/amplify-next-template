import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const backendPath = resolve(__dirname, "../../amplify/backend.ts");

describe("amplify/backend.ts", () => {
  const content = readFileSync(backendPath, "utf-8");

  it("should import defineBackend from @aws-amplify/backend", () => {
    assert.match(
      content,
      /import\s*\{\s*defineBackend\s*\}\s*from\s*['"]@aws-amplify\/backend['"]/,
      "should import defineBackend"
    );
  });

  it("should import auth from ./auth/resource", () => {
    assert.match(
      content,
      /import\s*\{\s*auth\s*\}\s*from\s*['"].\/auth\/resource/,
      "should import auth resource"
    );
  });

  it("should import data from ./data/resource", () => {
    assert.match(
      content,
      /import\s*\{\s*data\s*\}\s*from\s*['"].\/data\/resource/,
      "should import data resource"
    );
  });

  it("should call defineBackend with auth and data", () => {
    assert.match(
      content,
      /defineBackend\(\{[\s\S]*auth[\s\S]*data[\s\S]*\}\)/,
      "should call defineBackend with auth and data"
    );
  });
});
