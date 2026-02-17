const mockDefineAuth = jest.fn((config) => config);

jest.mock("@aws-amplify/backend", () => ({
  defineAuth: mockDefineAuth,
}));

describe("amplify/auth/resource.ts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDefineAuth.mockImplementation((config) => config);
  });

  it("exports the auth resource", () => {
    jest.isolateModules(() => {
      const resource = require("@/amplify/auth/resource");
      expect(resource.auth).toBeDefined();
    });
  });

  it("calls defineAuth", () => {
    jest.isolateModules(() => {
      require("@/amplify/auth/resource");
      expect(mockDefineAuth).toHaveBeenCalledTimes(1);
    });
  });

  it("configures login with email", () => {
    jest.isolateModules(() => {
      require("@/amplify/auth/resource");
      const config = mockDefineAuth.mock.calls[0][0];
      expect(config.loginWith).toBeDefined();
      expect(config.loginWith.email).toBe(true);
    });
  });
});
