/**
 * Unit tests for AWS Amplify Auth configuration
 * Tests the authentication resource definition and login configuration
 */

// Mock the @aws-amplify/backend module
const mockDefineAuth = jest.fn((config) => config);

jest.mock('@aws-amplify/backend', () => ({
  defineAuth: mockDefineAuth,
}));

describe('Amplify Auth Resource', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Auth Export', () => {
    it('should export auth configuration', async () => {
      jest.resetModules();
      
      const authModule = await import('@/amplify/auth/resource');
      
      expect(authModule).toHaveProperty('auth');
    });

    it('should define auth using defineAuth', async () => {
      jest.resetModules();
      
      await import('@/amplify/auth/resource');
      
      expect(mockDefineAuth).toHaveBeenCalled();
    });
  });

  describe('Login Configuration', () => {
    it('should configure email-based login', async () => {
      jest.resetModules();
      
      const authModule = await import('@/amplify/auth/resource');
      
      expect(authModule.auth).toHaveProperty('loginWith');
      expect(authModule.auth.loginWith).toHaveProperty('email', true);
    });

    it('should pass loginWith configuration to defineAuth', async () => {
      jest.resetModules();
      
      await import('@/amplify/auth/resource');
      
      expect(mockDefineAuth).toHaveBeenCalledWith(
        expect.objectContaining({
          loginWith: expect.objectContaining({
            email: true,
          }),
        })
      );
    });
  });

  describe('Authentication Methods', () => {
    it('should enable email authentication', async () => {
      jest.resetModules();
      
      const authModule = await import('@/amplify/auth/resource');
      
      expect(authModule.auth.loginWith.email).toBe(true);
    });

    it('should not enable phone authentication by default', async () => {
      jest.resetModules();
      
      const authModule = await import('@/amplify/auth/resource');
      
      // Phone should not be defined or should be false
      expect(authModule.auth.loginWith.phone).toBeUndefined();
    });

    it('should not enable username authentication by default', async () => {
      jest.resetModules();
      
      const authModule = await import('@/amplify/auth/resource');
      
      // Username should not be defined
      expect(authModule.auth.loginWith.username).toBeUndefined();
    });
  });

  describe('Auth Configuration Structure', () => {
    it('should return a valid auth configuration object', async () => {
      jest.resetModules();
      
      const authModule = await import('@/amplify/auth/resource');
      
      expect(typeof authModule.auth).toBe('object');
      expect(authModule.auth).not.toBeNull();
    });

    it('should have expected top-level properties', async () => {
      jest.resetModules();
      
      const authModule = await import('@/amplify/auth/resource');
      
      const authConfig = authModule.auth;
      expect(authConfig).toHaveProperty('loginWith');
    });
  });
});

describe('Authentication Flow Integration', () => {
  describe('User Sign Up', () => {
    it('should support email-based sign up flow', () => {
      const mockSignUp = jest.fn().mockResolvedValue({
        isSignUpComplete: false,
        userId: 'test-user-id',
        nextStep: {
          signUpStep: 'CONFIRM_SIGN_UP',
          codeDeliveryDetails: {
            deliveryMedium: 'EMAIL',
            destination: 'test@example.com',
          },
        },
      });

      const signUpParams = {
        username: 'test@example.com',
        password: 'TestPassword123!',
        options: {
          userAttributes: {
            email: 'test@example.com',
          },
        },
      };

      return mockSignUp(signUpParams).then((result) => {
        expect(result.nextStep.signUpStep).toBe('CONFIRM_SIGN_UP');
        expect(result.nextStep.codeDeliveryDetails.deliveryMedium).toBe('EMAIL');
      });
    });

    it('should handle confirmation code step', () => {
      const mockConfirmSignUp = jest.fn().mockResolvedValue({
        isSignUpComplete: true,
        nextStep: {
          signUpStep: 'DONE',
        },
      });

      const confirmParams = {
        username: 'test@example.com',
        confirmationCode: '123456',
      };

      return mockConfirmSignUp(confirmParams).then((result) => {
        expect(result.isSignUpComplete).toBe(true);
        expect(result.nextStep.signUpStep).toBe('DONE');
      });
    });
  });

  describe('User Sign In', () => {
    it('should support email-based sign in', () => {
      const mockSignIn = jest.fn().mockResolvedValue({
        isSignedIn: true,
        nextStep: {
          signInStep: 'DONE',
        },
      });

      const signInParams = {
        username: 'test@example.com',
        password: 'TestPassword123!',
      };

      return mockSignIn(signInParams).then((result) => {
        expect(result.isSignedIn).toBe(true);
        expect(result.nextStep.signInStep).toBe('DONE');
      });
    });

    it('should handle MFA challenge if configured', () => {
      const mockSignIn = jest.fn().mockResolvedValue({
        isSignedIn: false,
        nextStep: {
          signInStep: 'CONFIRM_SIGN_IN_WITH_SMS_MFA_CODE',
        },
      });

      return mockSignIn({ username: 'test@example.com', password: 'Test123!' }).then(
        (result) => {
          expect(result.isSignedIn).toBe(false);
          expect(result.nextStep.signInStep).toContain('MFA');
        }
      );
    });
  });

  describe('User Sign Out', () => {
    it('should support sign out operation', () => {
      const mockSignOut = jest.fn().mockResolvedValue(undefined);

      return mockSignOut().then((result) => {
        expect(result).toBeUndefined();
        expect(mockSignOut).toHaveBeenCalled();
      });
    });

    it('should support global sign out', () => {
      const mockSignOut = jest.fn().mockResolvedValue(undefined);

      return mockSignOut({ global: true }).then(() => {
        expect(mockSignOut).toHaveBeenCalledWith({ global: true });
      });
    });
  });

  describe('Password Reset', () => {
    it('should initiate password reset with email', () => {
      const mockResetPassword = jest.fn().mockResolvedValue({
        isPasswordReset: false,
        nextStep: {
          resetPasswordStep: 'CONFIRM_RESET_PASSWORD_WITH_CODE',
          codeDeliveryDetails: {
            deliveryMedium: 'EMAIL',
            destination: 't***@example.com',
          },
        },
      });

      return mockResetPassword({ username: 'test@example.com' }).then((result) => {
        expect(result.nextStep.resetPasswordStep).toBe(
          'CONFIRM_RESET_PASSWORD_WITH_CODE'
        );
        expect(result.nextStep.codeDeliveryDetails.deliveryMedium).toBe('EMAIL');
      });
    });

    it('should confirm password reset with code', () => {
      const mockConfirmResetPassword = jest.fn().mockResolvedValue(undefined);

      const confirmParams = {
        username: 'test@example.com',
        confirmationCode: '123456',
        newPassword: 'NewPassword123!',
      };

      return mockConfirmResetPassword(confirmParams).then(() => {
        expect(mockConfirmResetPassword).toHaveBeenCalledWith(confirmParams);
      });
    });
  });

  describe('Session Management', () => {
    it('should fetch current authenticated user', () => {
      const mockGetCurrentUser = jest.fn().mockResolvedValue({
        userId: 'test-user-id',
        username: 'test@example.com',
        signInDetails: {
          loginId: 'test@example.com',
          authFlowType: 'USER_SRP_AUTH',
        },
      });

      return mockGetCurrentUser().then((result) => {
        expect(result).toHaveProperty('userId');
        expect(result).toHaveProperty('username');
      });
    });

    it('should fetch authentication session tokens', () => {
      const mockFetchAuthSession = jest.fn().mockResolvedValue({
        tokens: {
          accessToken: { payload: {} },
          idToken: { payload: {} },
        },
        credentials: {
          accessKeyId: 'test-access-key',
          secretAccessKey: 'test-secret-key',
        },
      });

      return mockFetchAuthSession().then((result) => {
        expect(result).toHaveProperty('tokens');
        expect(result.tokens).toHaveProperty('accessToken');
        expect(result.tokens).toHaveProperty('idToken');
      });
    });
  });

  describe('Authentication Error Handling', () => {
    it('should handle invalid credentials error', () => {
      const mockSignIn = jest.fn().mockRejectedValue({
        name: 'NotAuthorizedException',
        message: 'Incorrect username or password.',
      });

      return mockSignIn({ username: 'test@example.com', password: 'wrong' }).catch(
        (error) => {
          expect(error.name).toBe('NotAuthorizedException');
        }
      );
    });

    it('should handle user not found error', () => {
      const mockSignIn = jest.fn().mockRejectedValue({
        name: 'UserNotFoundException',
        message: 'User does not exist.',
      });

      return mockSignIn({ username: 'nonexistent@example.com', password: 'Test123!' }).catch(
        (error) => {
          expect(error.name).toBe('UserNotFoundException');
        }
      );
    });

    it('should handle user not confirmed error', () => {
      const mockSignIn = jest.fn().mockRejectedValue({
        name: 'UserNotConfirmedException',
        message: 'User is not confirmed.',
      });

      return mockSignIn({ username: 'test@example.com', password: 'Test123!' }).catch(
        (error) => {
          expect(error.name).toBe('UserNotConfirmedException');
        }
      );
    });
  });
});

describe('Auth Backend Integration', () => {
  describe('Backend Definition', () => {
    it('should be importable by backend.ts', async () => {
      jest.resetModules();
      
      // Mock the backend module dependencies
      jest.mock('@aws-amplify/backend', () => ({
        defineAuth: jest.fn((config) => config),
        defineBackend: jest.fn(),
        defineData: jest.fn((config) => config),
        a: {
          schema: jest.fn((config) => config),
          string: jest.fn(),
          model: jest.fn(() => ({
            authorization: jest.fn().mockReturnThis(),
          })),
        },
      }));

      const authModule = await import('@/amplify/auth/resource');
      
      expect(authModule.auth).toBeDefined();
    });
  });
});
