const mockString = jest.fn();
const mockAuthorization = jest.fn();
const mockPublicApiKey = jest.fn();

const mockModel = {
  authorization: mockAuthorization,
};

const mockModelFn = jest.fn(() => mockModel);

mockString.mockReturnValue("string-field");
mockAuthorization.mockImplementation((fn) => {
  const allow = { publicApiKey: mockPublicApiKey };
  mockPublicApiKey.mockReturnValue("public-api-key-rule");
  fn(allow);
  return mockModel;
});

const mockSchema = jest.fn();
const mockDefineData = jest.fn();

jest.mock("@aws-amplify/backend", () => ({
  a: {
    schema: mockSchema,
    model: mockModelFn,
    string: mockString,
  },
  defineData: mockDefineData,
  // ClientSchema is a type - no need to mock
}));

// Set up return values before import
mockSchema.mockImplementation((models) => {
  return { models };
});
mockDefineData.mockImplementation((config) => config);

describe("amplify/data/resource.ts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSchema.mockImplementation((models) => ({ models }));
    mockDefineData.mockImplementation((config) => config);
    mockAuthorization.mockImplementation((fn) => {
      const allow = { publicApiKey: mockPublicApiKey };
      mockPublicApiKey.mockReturnValue("public-api-key-rule");
      fn(allow);
      return mockModel;
    });
    mockModelFn.mockReturnValue(mockModel);
  });

  it("exports the data resource", () => {
    jest.isolateModules(() => {
      const resource = require("@/amplify/data/resource");
      expect(resource.data).toBeDefined();
    });
  });

  it("calls defineData with schema configuration", () => {
    jest.isolateModules(() => {
      require("@/amplify/data/resource");
      expect(mockDefineData).toHaveBeenCalledTimes(1);
    });
  });

  it("configures the schema with a Todo model", () => {
    jest.isolateModules(() => {
      require("@/amplify/data/resource");
      expect(mockSchema).toHaveBeenCalledTimes(1);
      const schemaArg = mockSchema.mock.calls[0][0];
      expect(schemaArg).toHaveProperty("Todo");
    });
  });

  it("defines the Todo model with a content field of type string", () => {
    jest.isolateModules(() => {
      require("@/amplify/data/resource");
      expect(mockSchema).toHaveBeenCalled();
      const schemaArg = mockSchema.mock.calls[0][0];
      // The Todo is created via a.model({ content: a.string() })
      // which means mockModelFn was called with { content: <result of a.string()> }
      expect(mockModelFn).toHaveBeenCalled();
      const modelArg = mockModelFn.mock.calls[0][0];
      expect(modelArg).toHaveProperty("content");
    });
  });

  it("sets authorization rule to publicApiKey", () => {
    jest.isolateModules(() => {
      require("@/amplify/data/resource");
      expect(mockAuthorization).toHaveBeenCalled();
      expect(mockPublicApiKey).toHaveBeenCalled();
    });
  });

  it("configures default authorization mode as apiKey", () => {
    jest.isolateModules(() => {
      require("@/amplify/data/resource");
      const defineDataArg = mockDefineData.mock.calls[0][0];
      expect(defineDataArg.authorizationModes).toBeDefined();
      expect(defineDataArg.authorizationModes.defaultAuthorizationMode).toBe(
        "apiKey"
      );
    });
  });

  it("sets API key expiration to 30 days", () => {
    jest.isolateModules(() => {
      require("@/amplify/data/resource");
      const defineDataArg = mockDefineData.mock.calls[0][0];
      expect(
        defineDataArg.authorizationModes.apiKeyAuthorizationMode.expiresInDays
      ).toBe(30);
    });
  });
});
