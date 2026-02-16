const mockDefineAuth = jest.fn((config: unknown) => ({
  type: "auth-resource",
  config,
}));

jest.mock("@aws-amplify/backend", () => ({
  defineAuth: mockDefineAuth,
}));

import { auth } from "@/amplify/auth/resource";

describe("Amplify Auth Resource (amplify/auth/resource.ts)", () => {
  describe("Auth resource export", () => {
    it("exports an auth resource", () => {
      expect(auth).toBeDefined();
    });

    it("calls defineAuth to create the auth resource", () => {
      expect(mockDefineAuth).toHaveBeenCalled();
    });

    it("calls defineAuth exactly once", () => {
      expect(mockDefineAuth).toHaveBeenCalledTimes(1);
    });
  });

  describe("Login mechanism configuration", () => {
    it("configures loginWith property", () => {
      const authConfig = mockDefineAuth.mock.calls[0][0];
      expect(authConfig).toHaveProperty("loginWith");
    });

    it("enables email-based login", () => {
      const authConfig = mockDefineAuth.mock.calls[0][0];
      expect(authConfig.loginWith).toEqual({
        email: true,
      });
    });

    it("does not configure other login methods", () => {
      const authConfig = mockDefineAuth.mock.calls[0][0];
      const loginWith = authConfig.loginWith;
      // Only email should be configured
      expect(Object.keys(loginWith)).toEqual(["email"]);
    });
  });
});
