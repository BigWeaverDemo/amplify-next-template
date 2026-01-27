import { defineData, a } from '@aws-amplify/backend';

// Mock the @aws-amplify/backend module
jest.mock('@aws-amplify/backend', () => {
  return {
    a: {
      schema: jest.fn((definition) => ({
        ...definition,
        _schemaType: 'schema',
      })),
      model: jest.fn((fields) => ({
        ...fields,
        authorization: jest.fn((authFn) => {
          // Call the authorization function to capture what it does
          const mockAllow = {
            publicApiKey: jest.fn(() => 'publicApiKey'),
          };
          authFn(mockAllow);
          return {
            ...fields,
            _authorization: 'configured',
          };
        }),
      })),
      string: jest.fn(() => ({ _type: 'string' })),
    },
    defineData: jest.fn((config) => ({
      ...config,
      _type: 'data',
    })),
  };
});

describe('Data Resource Configuration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
  });

  describe('Schema Definition', () => {
    it('should call a.schema with Todo model', async () => {
      await import('@/amplify/data/resource');
      
      expect(a.schema).toHaveBeenCalled();
    });

    it('should define Todo model with content field', async () => {
      await import('@/amplify/data/resource');
      
      const schemaCallArgs = (a.schema as jest.Mock).mock.calls[0][0];
      expect(schemaCallArgs).toHaveProperty('Todo');
    });

    it('should export Schema type', async () => {
      const dataModule = await import('@/amplify/data/resource');
      
      expect(dataModule).toHaveProperty('Schema');
    });
  });

  describe('defineData Configuration', () => {
    it('should call defineData with schema configuration', async () => {
      await import('@/amplify/data/resource');
      
      expect(defineData).toHaveBeenCalled();
    });

    it('should configure defaultAuthorizationMode as apiKey', async () => {
      await import('@/amplify/data/resource');
      
      expect(defineData).toHaveBeenCalledWith(
        expect.objectContaining({
          authorizationModes: expect.objectContaining({
            defaultAuthorizationMode: 'apiKey',
          }),
        })
      );
    });

    it('should configure apiKeyAuthorizationMode with 30 days expiry', async () => {
      await import('@/amplify/data/resource');
      
      expect(defineData).toHaveBeenCalledWith(
        expect.objectContaining({
          authorizationModes: expect.objectContaining({
            apiKeyAuthorizationMode: expect.objectContaining({
              expiresInDays: 30,
            }),
          }),
        })
      );
    });
  });

  describe('Authorization Configuration', () => {
    it('should include authorizationModes in data configuration', async () => {
      await import('@/amplify/data/resource');
      
      const callArgs = (defineData as jest.Mock).mock.calls[0][0];
      expect(callArgs).toHaveProperty('authorizationModes');
    });

    it('should have correct authorization structure', async () => {
      await import('@/amplify/data/resource');
      
      const callArgs = (defineData as jest.Mock).mock.calls[0][0];
      expect(callArgs.authorizationModes).toEqual({
        defaultAuthorizationMode: 'apiKey',
        apiKeyAuthorizationMode: {
          expiresInDays: 30,
        },
      });
    });
  });

  describe('Export Validation', () => {
    it('should export data resource', async () => {
      const dataModule = await import('@/amplify/data/resource');
      
      expect(dataModule).toHaveProperty('data');
    });

    it('should export data with schema and authorizationModes', async () => {
      const { data } = await import('@/amplify/data/resource');
      
      expect(data).toHaveProperty('schema');
      expect(data).toHaveProperty('authorizationModes');
    });

    it('should export Schema type definition', async () => {
      const dataModule = await import('@/amplify/data/resource');
      
      // Schema is a type export, so we just verify the module exports it
      expect('Schema' in dataModule).toBe(true);
    });
  });

  describe('Todo Model Structure', () => {
    it('should define Todo model with string content field', async () => {
      await import('@/amplify/data/resource');
      
      expect(a.model).toHaveBeenCalled();
    });

    it('should use a.string() for content field type', async () => {
      await import('@/amplify/data/resource');
      
      const modelCallArgs = (a.model as jest.Mock).mock.calls[0][0];
      expect(modelCallArgs).toHaveProperty('content');
    });
  });

  describe('API Key Expiration', () => {
    it('should set API key expiration to 30 days', async () => {
      await import('@/amplify/data/resource');
      
      const callArgs = (defineData as jest.Mock).mock.calls[0][0];
      const expiresInDays = callArgs.authorizationModes.apiKeyAuthorizationMode.expiresInDays;
      
      expect(expiresInDays).toBe(30);
    });

    it('should have a reasonable API key expiration period', async () => {
      await import('@/amplify/data/resource');
      
      const callArgs = (defineData as jest.Mock).mock.calls[0][0];
      const expiresInDays = callArgs.authorizationModes.apiKeyAuthorizationMode.expiresInDays;
      
      expect(expiresInDays).toBeGreaterThan(0);
      expect(expiresInDays).toBeLessThanOrEqual(365);
    });
  });
});
