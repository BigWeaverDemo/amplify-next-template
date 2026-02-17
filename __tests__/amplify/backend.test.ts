const mockDefineBackend = jest.fn();
const mockAuth = { type: "auth" };
const mockData = { type: "data" };

jest.mock("@aws-amplify/backend", () => ({
  defineBackend: mockDefineBackend,
}));

jest.mock("@/amplify/auth/resource", () => ({
  auth: mockAuth,
}));

jest.mock("@/amplify/data/resource", () => ({
  data: mockData,
}));

describe("amplify/backend.ts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls defineBackend", () => {
    jest.isolateModules(() => {
      require("@/amplify/backend");
      expect(mockDefineBackend).toHaveBeenCalledTimes(1);
    });
  });

  it("passes auth resource to defineBackend", () => {
    jest.isolateModules(() => {
      require("@/amplify/backend");
      const config = mockDefineBackend.mock.calls[0][0];
      expect(config.auth).toBeDefined();
      expect(config.auth).toBe(mockAuth);
    });
  });

  it("passes data resource to defineBackend", () => {
    jest.isolateModules(() => {
      require("@/amplify/backend");
      const config = mockDefineBackend.mock.calls[0][0];
      expect(config.data).toBeDefined();
      expect(config.data).toBe(mockData);
    });
  });

  it("configures backend with both auth and data resources", () => {
    jest.isolateModules(() => {
      require("@/amplify/backend");
      expect(mockDefineBackend).toHaveBeenCalledWith({
        auth: mockAuth,
        data: mockData,
      });
    });
  });
});
