import "@testing-library/jest-dom";

// Mock next/font/google
jest.mock("next/font/google", () => ({
  Inter: () => ({
    className: "inter-mock-class",
    style: { fontFamily: "Inter" },
  }),
}));

// Mock aws-amplify
jest.mock("aws-amplify", () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

// Mock aws-amplify/data
jest.mock("aws-amplify/data", () => ({
  generateClient: jest.fn(() => ({
    models: {
      Todo: {
        observeQuery: jest.fn(() => ({
          subscribe: jest.fn(),
        })),
        create: jest.fn(),
        list: jest.fn(),
      },
    },
  })),
}));

// Mock @aws-amplify/ui-react/styles.css
jest.mock("@aws-amplify/ui-react/styles.css", () => ({}));

// Mock amplify_outputs.json
jest.mock("@/amplify_outputs.json", () => ({
  version: "1",
  auth: {},
  data: {},
}));

// Mock window.prompt
Object.defineProperty(window, "prompt", {
  writable: true,
  value: jest.fn(),
});
