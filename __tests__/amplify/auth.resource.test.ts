import { auth } from "@/amplify/auth/resource";

jest.mock("@aws-amplify/backend", () => ({
  defineAuth: jest.fn((config) => ({
    ...config,
    _type: "auth",
  })),
}));

describe("Auth Resource Configuration", () => {
  describe("Authentication Settings", () => {
    it("is defined and exported", () => {
      expect(auth).toBeDefined();
    });

    it("configures email login", () => {
      expect(auth).toHaveProperty("loginWith");
      expect(auth.loginWith).toHaveProperty("email", true);
    });

    it("has email as the login method", () => {
      expect(auth.loginWith.email).toBe(true);
    });
  });

  describe("Configuration Structure", () => {
    it("has loginWith property at top level", () => {
      const keys = Object.keys(auth);
      expect(keys).toContain("loginWith");
    });

    it("loginWith contains email configuration", () => {
      const loginWithKeys = Object.keys(auth.loginWith);
      expect(loginWithKeys).toContain("email");
    });
  });
});
