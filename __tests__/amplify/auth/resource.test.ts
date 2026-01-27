import { defineAuth } from '@aws-amplify/backend';

// Mock the @aws-amplify/backend module
jest.mock('@aws-amplify/backend', () => ({
  defineAuth: jest.fn((config) => ({
    ...config,
    _type: 'auth',
  })),
}));

describe('Auth Resource Configuration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
  });

  describe('defineAuth configuration', () => {
    it('should call defineAuth with correct configuration', async () => {
      // Re-import to trigger the module execution
      await import('@/amplify/auth/resource');
      
      expect(defineAuth).toHaveBeenCalled();
    });

    it('should configure loginWith email enabled', async () => {
      await import('@/amplify/auth/resource');
      
      expect(defineAuth).toHaveBeenCalledWith(
        expect.objectContaining({
          loginWith: expect.objectContaining({
            email: true,
          }),
        })
      );
    });

    it('should export auth resource', async () => {
      const { auth } = await import('@/amplify/auth/resource');
      
      expect(auth).toBeDefined();
      expect(auth).toHaveProperty('loginWith');
    });
  });

  describe('Auth Configuration Structure', () => {
    it('should have loginWith property in configuration', async () => {
      await import('@/amplify/auth/resource');
      
      const callArgs = (defineAuth as jest.Mock).mock.calls[0][0];
      expect(callArgs).toHaveProperty('loginWith');
    });

    it('should have email login method configured', async () => {
      await import('@/amplify/auth/resource');
      
      const callArgs = (defineAuth as jest.Mock).mock.calls[0][0];
      expect(callArgs.loginWith).toHaveProperty('email', true);
    });

    it('should not have other login methods configured by default', async () => {
      await import('@/amplify/auth/resource');
      
      const callArgs = (defineAuth as jest.Mock).mock.calls[0][0];
      expect(callArgs.loginWith.phone).toBeUndefined();
      expect(callArgs.loginWith.username).toBeUndefined();
    });
  });

  describe('Export Validation', () => {
    it('should export a valid auth object', async () => {
      const authModule = await import('@/amplify/auth/resource');
      
      expect(authModule).toHaveProperty('auth');
      expect(typeof authModule.auth).toBe('object');
    });

    it('should export auth with expected structure', async () => {
      const { auth } = await import('@/amplify/auth/resource');
      
      expect(auth).toMatchObject({
        loginWith: {
          email: true,
        },
      });
    });
  });
});
