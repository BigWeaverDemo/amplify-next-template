import { mock } from "bun:test";

// ============================================================================
// Track calls to Amplify backend functions for test assertions
// ============================================================================
export const defineAuthCalls: any[] = [];
export const defineDataCalls: any[] = [];
export const defineBackendCalls: any[] = [];

// ============================================================================
// Mock: react
// ============================================================================
mock.module("react", () => {
  const createElement = (type: any, props: any, ...children: any[]) => ({
    type,
    props: { ...props, children: children.length === 1 ? children[0] : children },
  });

  const useState = (initial: any) => [initial, () => {}];
  const useEffect = (_fn: any, _deps?: any[]) => {};
  const Fragment = Symbol("Fragment");

  return {
    default: { createElement, useState, useEffect, Fragment },
    createElement,
    useState,
    useEffect,
    Fragment,
  };
});

// ============================================================================
// Mock: react/jsx-runtime (used by JSX transform)
// ============================================================================
mock.module("react/jsx-runtime", () => {
  const jsx = (type: any, props: any, key?: any) => ({
    type,
    props,
    key: key ?? null,
  });

  return {
    jsx,
    jsxs: jsx,
    jsxDEV: jsx,
    Fragment: Symbol("Fragment"),
  };
});

// ============================================================================
// Mock: react/jsx-dev-runtime (used by JSX transform in dev mode)
// ============================================================================
mock.module("react/jsx-dev-runtime", () => {
  const jsxDEV = (type: any, props: any, key?: any) => ({
    type,
    props,
    key: key ?? null,
  });

  return {
    jsxDEV,
    Fragment: Symbol("Fragment"),
  };
});

// ============================================================================
// Mock: react-dom
// ============================================================================
mock.module("react-dom", () => ({
  default: {},
  createRoot: () => ({ render: () => {} }),
  hydrateRoot: () => ({ render: () => {} }),
}));

// ============================================================================
// Mock: aws-amplify
// ============================================================================
mock.module("aws-amplify", () => ({
  Amplify: {
    configure: () => {},
  },
}));

// ============================================================================
// Mock: aws-amplify/data
// ============================================================================
mock.module("aws-amplify/data", () => ({
  generateClient: () => ({
    models: {
      Todo: {
        observeQuery: () => ({
          subscribe: (_handler: any) => ({ unsubscribe: () => {} }),
        }),
        create: async (_input: any) => ({ data: { id: "mock-id", content: "mock" } }),
        list: async () => ({ data: [] }),
      },
    },
  }),
}));

// ============================================================================
// Mock: @aws-amplify/backend
// ============================================================================
mock.module("@aws-amplify/backend", () => {
  // Chainable `a` builder
  const a: any = {
    string: () => ({ _type: "string" }),
    id: () => ({ _type: "id" }),
    integer: () => ({ _type: "integer" }),
    boolean: () => ({ _type: "boolean" }),
    model: (fields: any) => ({
      ...fields,
      _type: "model",
      authorization: (fn: any) => {
        const allow = {
          publicApiKey: () => "publicApiKey",
          owner: () => "owner",
          authenticated: () => "authenticated",
        };
        fn(allow);
        return { ...fields, _type: "model", _auth: fn };
      },
    }),
    schema: (models: any) => models,
  };

  const defineAuth = (...args: any[]) => {
    defineAuthCalls.push(args);
    return { _type: "auth", _args: args };
  };

  const defineData = (...args: any[]) => {
    defineDataCalls.push(args);
    return { _type: "data", _args: args };
  };

  const defineBackend = (...args: any[]) => {
    defineBackendCalls.push(args);
    return { _type: "backend", _args: args };
  };

  // ClientSchema is a type-only export; provide a dummy for runtime
  const ClientSchema = {};

  return {
    a,
    defineAuth,
    defineData,
    defineBackend,
    ClientSchema,
  };
});

// ============================================================================
// Mock: @aws-amplify/ui-react/styles.css
// ============================================================================
mock.module("@aws-amplify/ui-react/styles.css", () => ({}));

// ============================================================================
// Mock: CSS imports (various paths used in the project)
// ============================================================================
mock.module("./../app/app.css", () => ({}));
mock.module("./app.css", () => ({}));

// ============================================================================
// Mock: @/amplify_outputs.json (does not exist on disk; in .gitignore)
// ============================================================================
mock.module("@/amplify_outputs.json", () => ({
  default: {},
}));

// ============================================================================
// Mock: next/font/google
// ============================================================================
mock.module("next/font/google", () => ({
  Inter: (_opts?: any) => ({ className: "mock-inter" }),
}));

// ============================================================================
// Mock: next (Metadata type is type-only; provide empty module)
// ============================================================================
mock.module("next", () => ({
  default: {},
}));
