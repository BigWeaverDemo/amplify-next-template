// Mock @aws-amplify/backend before importing
const mockString = jest.fn(() => "string-field");
const mockModel = jest.fn();
const mockSchema = jest.fn();

const mockAuthorizationCallback = jest.fn();
const mockPublicApiKey = jest.fn(() => "publicApiKey-rule");
const mockAuthorizationChain = {
  authorization: jest.fn((callback: (allow: { publicApiKey: typeof mockPublicApiKey }) => unknown[]) => {
    const result = callback({ publicApiKey: mockPublicApiKey });
    mockAuthorizationCallback(result);
    return mockAuthorizationChain;
  }),
};

mockModel.mockReturnValue(mockAuthorizationChain);

mockSchema.mockReturnValue({
  Todo: {
    model: mockModel,
  },
});

const mockDefineData = jest.fn((config: unknown) => ({
  type: "data-resource",
  config,
}));

jest.mock("@aws-amplify/backend", () => ({
  a: {
    schema: mockSchema,
    model: mockModel,
    string: mockString,
  },
  defineData: mockDefineData,
  // Provide a stub for ClientSchema type usage
}));

// Now import the module under test
import { data } from "@/amplify/data/resource";

describe("Amplify Data Resource (amplify/data/resource.ts)", () => {
  describe("Schema definition", () => {
    it("defines a schema using a.schema()", () => {
      expect(mockSchema).toHaveBeenCalled();
    });

    it("defines a Todo model with a content field", () => {
      // The schema call receives an object with Todo
      const schemaArg = mockSchema.mock.calls[0][0];
      expect(schemaArg).toHaveProperty("Todo");
    });

    it("Todo model uses a.model() with content as a.string()", () => {
      // a.model() should have been called
      expect(mockModel).toHaveBeenCalled();
      const modelArg = mockModel.mock.calls[0][0];
      expect(modelArg).toHaveProperty("content");
    });

    it("authorization uses publicApiKey()", () => {
      expect(mockAuthorizationChain.authorization).toHaveBeenCalled();
      expect(mockPublicApiKey).toHaveBeenCalled();
    });
  });

  describe("Data resource configuration", () => {
    it("exports data resource created with defineData", () => {
      expect(mockDefineData).toHaveBeenCalled();
      expect(data).toBeDefined();
    });

    it("configures defineData with the schema", () => {
      const defineDataArg = mockDefineData.mock.calls[0][0];
      expect(defineDataArg).toHaveProperty("schema");
    });

    it("sets defaultAuthorizationMode to 'apiKey'", () => {
      const defineDataArg = mockDefineData.mock.calls[0][0];
      expect(defineDataArg.authorizationModes).toBeDefined();
      expect(defineDataArg.authorizationModes.defaultAuthorizationMode).toBe("apiKey");
    });

    it("configures apiKeyAuthorizationMode with expiresInDays of 30", () => {
      const defineDataArg = mockDefineData.mock.calls[0][0];
      expect(defineDataArg.authorizationModes.apiKeyAuthorizationMode).toEqual({
        expiresInDays: 30,
      });
    });
  });
});
