/**
 * Test helper: registers a custom require handler for .ts files
 * that strips TypeScript-specific syntax and converts ESM to CJS.
 * Also provides mock module registration for external dependencies.
 */

"use strict";

const Module = require("module");
const fs = require("fs");
const path = require("path");

const mockRegistry = {};

/**
 * Register a mock module so that require(name) returns the mock.
 * @param {string} name - The module specifier (e.g. "@aws-amplify/backend")
 * @param {*} mockExports - The value to return from require(name)
 */
function registerMock(name, mockExports) {
  mockRegistry[name] = mockExports;
}

/**
 * Clear all registered mocks.
 */
function clearMocks() {
  for (const key of Object.keys(mockRegistry)) {
    delete mockRegistry[key];
  }
}

// Override Module._load to intercept mock modules
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (mockRegistry[request] !== undefined) {
    return mockRegistry[request];
  }
  return origLoad.call(this, request, parent, isMain);
};

/**
 * Strip TypeScript syntax from source and convert ESM imports/exports to CJS.
 * This is a simple regex-based approach sufficient for the project's .ts files.
 */
function stripTypescript(source) {
  let result = source;

  // Remove "use client" directive
  result = result.replace(/^["']use client["'];?\s*\n/gm, "");

  // Remove full-line type-only imports: import type { X } from "y";
  result = result.replace(
    /import\s+type\s+\{[^}]*\}\s+from\s+["'][^"']*["'];?\s*\n?/g,
    ""
  );
  result = result.replace(
    /import\s+type\s+\w+\s+from\s+["'][^"']*["'];?\s*\n?/g,
    ""
  );

  // Remove 'type' keyword from mixed imports: import { type X, a, defineData } from "y"
  result = result.replace(
    /import\s+\{([^}]+)\}\s+from\s+["']([^"']+)["'];?/g,
    (match, imports, modSource) => {
      const cleaned = imports
        .split(",")
        .filter((i) => !i.trim().startsWith("type "))
        .join(",");
      if (!cleaned.trim()) return "";
      return `import { ${cleaned} } from "${modSource}";`;
    }
  );

  // Remove export type statements
  result = result.replace(/export\s+type\s+[^;]*;/g, "");

  // Remove generic type parameters on function calls: generateClient<Schema>()
  result = result.replace(
    /(\w+)\s*<[^>()]+>\s*\(/g,
    "$1("
  );

  // Remove type annotations from variable declarations: const x: Type = ...
  result = result.replace(
    /:\s*(?:Array<[^>]+>|Schema\[[^\]]*\](?:\[[^\]]*\])?|React\.ReactNode|Metadata|[A-Z]\w*(?:\[\])?)\s*(?=[=,);])/g,
    ""
  );

  // Remove type annotations from function parameters: ({ children }: { children: React.ReactNode })
  result = result.replace(
    /(\w+)\s*:\s*\{[^}]*children\s*:\s*React\.ReactNode[^}]*\}/g,
    "$1"
  );

  // Convert ESM default imports: import X from "y" => const X = require("y")
  result = result.replace(
    /import\s+(\w+)\s+from\s+["']([^"']+)["'];?/g,
    'const $1 = require("$2");'
  );

  // Convert ESM named imports: import { a, b } from "y" => const { a, b } = require("y")
  result = result.replace(
    /import\s+\{([^}]+)\}\s+from\s+["']([^"']+)["'];?/g,
    'const { $1 } = require("$2");'
  );

  // Convert side-effect imports: import "x" => require("x")
  result = result.replace(/import\s+["']([^"']+)["'];?/g, 'require("$1");');

  // Convert export default: export default function X => module.exports = function X
  result = result.replace(
    /export\s+default\s+function\s+/g,
    "module.exports = function "
  );
  result = result.replace(
    /export\s+default\s+/g,
    "module.exports = "
  );

  // Convert named exports at declaration: export const X = ...
  // We need to track these for later export
  const namedExports = [];
  result = result.replace(
    /export\s+const\s+(\w+)/g,
    (match, name) => {
      namedExports.push(name);
      return `const ${name}`;
    }
  );

  // Add named exports at end of file
  if (namedExports.length > 0) {
    result += "\n" + namedExports
      .map((name) => `Object.defineProperty(exports, "${name}", { get: function() { return ${name}; } });`)
      .join("\n");
  }

  return result;
}

/**
 * Register the .ts extension handler.
 */
let _tsHandlerRegistered = false;
let _rootDir = "";
function registerTsHandler(rootDir) {
  _rootDir = rootDir;
  if (_tsHandlerRegistered) return;
  _tsHandlerRegistered = true;

  require.extensions[".ts"] = function (module, filename) {
    let content = fs.readFileSync(filename, "utf8");
    content = stripTypescript(content);

    // Handle path aliases: @/ => rootDir/
    content = content.replace(
      /require\("@\/([^"]+)"\)/g,
      (match, p) => `require("${path.join(_rootDir, p)}")`
    );

    module._compile(content, filename);
  };
}

/**
 * Load a .ts module with mocks, returning its exports.
 * @param {string} filePath - Absolute path to the .ts file
 * @param {string} rootDir - Project root directory for path alias resolution
 * @returns {object} The module's exports
 */
function loadTsModule(filePath, rootDir) {
  registerTsHandler(rootDir);

  // Clear require cache for the target module so it re-evaluates
  if (require.cache[filePath]) {
    delete require.cache[filePath];
  }

  // Directly load the file through our custom .ts extension handler
  const m = new Module(filePath);
  m.filename = filePath;
  m.paths = Module._nodeModulePaths(path.dirname(filePath));

  const content = fs.readFileSync(filePath, "utf8");
  let transpiled = stripTypescript(content);

  // Handle path aliases: @/ => rootDir/
  transpiled = transpiled.replace(
    /require\("@\/([^"]+)"\)/g,
    (match, p) => `require("${path.join(rootDir, p)}")`
  );

  m._compile(transpiled, filePath);

  // Cache it
  require.cache[filePath] = m;

  return m.exports;
}

module.exports = {
  registerMock,
  clearMocks,
  stripTypescript,
  registerTsHandler,
  loadTsModule,
};
