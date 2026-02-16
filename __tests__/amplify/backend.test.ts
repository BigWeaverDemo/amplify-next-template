const mockDefineBackend = jest.fn();

jest.mock("@aws-amplify/backend", () => ({
  defineBackend: mockDefineBackend,
}));

// Mock the auth and data resources
const mockAuth = { type: "auth-resource" };
const mockData = { type: "data-resource" };

jest.mock("@/amplify/auth/resource", () => ({
  auth: mockAuth,
}));

jest.mock("@/amplify/data/resource", () => ({
  data: mockData,
}));

// Import the module which triggers defineBackend call
import "@/amplify/backend";

describe("Amplify Backend Definition (amplify/backend.ts)", () => {
  it("calls defineBackend", () => {
    expect(mockDefineBackend).toHaveBeenCalled();
  });

  it("calls defineBackend exactly once", () => {
    expect(mockDefineBackend).toHaveBeenCalledTimes(1);
  });

  it("passes auth resource to defineBackend", () => {
    const backendConfig = mockDefineBackend.mock.calls[0][0];
    expect(backendConfig).toHaveProperty("auth");
    expect(backendConfig.auth).toBe(mockAuth);
  });

  it("passes data resource to defineBackend", () => {
    const backendConfig = mockDefineBackend.mock.calls[0][0];
    expect(backendConfig).toHaveProperty("data");
    expect(backendConfig.data).toBe(mockData);
  });

  it("passes both auth and data resources together", () => {
    const backendConfig = mockDefineBackend.mock.calls[0][0];
    expect(backendConfig).toEqual({
      auth: mockAuth,
      data: mockData,
    });
  });
});
