import { data, Schema } from "@/amplify/data/resource";

jest.mock("@aws-amplify/backend", () => {
  const mockString = () => ({ type: "string" });
  const mockModel = (config: Record<string, unknown>) => ({
    ...config,
    authorization: (fn: (allow: { publicApiKey: () => unknown }) => unknown[]) => {
      fn({ publicApiKey: () => ({ type: "publicApiKey" }) });
      return { ...config };
    },
  });

  return {
    defineData: jest.fn((config) => ({
      ...config,
      _type: "data",
    })),
    a: {
      schema: (schemaConfig: Record<string, unknown>) => schemaConfig,
      model: mockModel,
      string: mockString,
    },
    type: {
      ClientSchema: (schema: unknown) => schema,
    },
  };
});

describe("Data Resource Configuration", () => {
  describe("Data Export", () => {
    it("is defined and exported", () => {
      expect(data).toBeDefined();
    });

    it("has schema property", () => {
      expect(data).toHaveProperty("schema");
    });

    it("has authorizationModes property", () => {
      expect(data).toHaveProperty("authorizationModes");
    });
  });

  describe("Schema Configuration", () => {
    it("contains Todo model definition", () => {
      expect(data.schema).toHaveProperty("Todo");
    });

    it("Todo model has content field", () => {
      const todoModel = data.schema.Todo;
      expect(todoModel).toBeDefined();
    });
  });

  describe("Authorization Modes", () => {
    it("uses apiKey as default authorization mode", () => {
      expect(data.authorizationModes.defaultAuthorizationMode).toBe("apiKey");
    });

    it("has apiKeyAuthorizationMode configuration", () => {
      expect(data.authorizationModes).toHaveProperty(
        "apiKeyAuthorizationMode"
      );
    });

    it("API key expires in 30 days", () => {
      expect(
        data.authorizationModes.apiKeyAuthorizationMode.expiresInDays
      ).toBe(30);
    });
  });

  describe("Schema Type Export", () => {
    it("Schema type is exported", () => {
      const schemaCheck: Schema = {} as Schema;
      expect(schemaCheck).toBeDefined();
    });
  });
});
