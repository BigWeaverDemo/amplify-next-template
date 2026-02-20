import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/amplify_outputs\\.json$": "<rootDir>/__mocks__/mock_amplify_outputs.json",
    "^.*/amplify_outputs\\.json$": "<rootDir>/__mocks__/mock_amplify_outputs.json",
  },
};

export default createJestConfig(config);
