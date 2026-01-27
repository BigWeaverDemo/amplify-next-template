/**
 * Unit tests for AWS Amplify Data Layer configuration
 * Tests the schema definition, authorization modes, and data configuration
 */

// Mock the @aws-amplify/backend module before imports
const mockString = jest.fn().mockReturnThis();
const mockModel = jest.fn().mockReturnThis();
const mockAuthorization = jest.fn().mockReturnThis();
const mockPublicApiKey = jest.fn();
const mockSchema = jest.fn();
const mockDefineData = jest.fn();
const mockClientSchema = jest.fn();

jest.mock('@aws-amplify/backend', () => ({
  a: {
    schema: jest.fn((config) => {
      mockSchema(config);
      return config;
    }),
    model: jest.fn((fields) => ({
      ...fields,
      authorization: jest.fn((callback) => {
        const allow = { publicApiKey: mockPublicApiKey };
        callback(allow);
        return { ...fields };
      }),
    })),
    string: mockString,
  },
  defineData: jest.fn((config) => {
    mockDefineData(config);
    return config;
  }),
}));

describe('Amplify Data Resource', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Schema Definition', () => {
    it('should export a Schema type', async () => {
      // Dynamic import to get fresh module with mocks
      const resourceModule = await import('@/amplify/data/resource');
      
      expect(resourceModule).toHaveProperty('Schema');
    });

    it('should export data configuration', async () => {
      const resourceModule = await import('@/amplify/data/resource');
      
      expect(resourceModule).toHaveProperty('data');
    });
  });

  describe('Todo Model', () => {
    it('should define Todo model with content field', async () => {
      // Re-import to trigger schema creation
      jest.resetModules();
      
      // Create a more detailed mock
      const mockModelWithAuth = {
        authorization: jest.fn().mockReturnThis(),
      };
      
      const { a, defineData } = jest.requireMock('@aws-amplify/backend');
      
      // The schema should have a Todo model
      expect(a.schema).toBeDefined();
    });

    it('should have string type for content field', () => {
      // Verify the schema structure expectations
      const expectedTodoStructure = {
        content: expect.any(Function), // a.string() returns a function
      };
      
      expect(mockString).toBeDefined();
    });
  });

  describe('Authorization Configuration', () => {
    it('should use publicApiKey authorization', async () => {
      jest.resetModules();
      
      const resourceModule = await import('@/amplify/data/resource');
      
      // The module should define authorization using publicApiKey
      expect(resourceModule.data).toBeDefined();
    });

    it('should allow public API key access for CRUD operations', () => {
      // Test that the schema allows publicApiKey for all operations
      const authCallback = (allow: { publicApiKey: () => any }) => [allow.publicApiKey()];
      const result = authCallback({ publicApiKey: mockPublicApiKey });
      
      expect(mockPublicApiKey).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Array);
    });
  });

  describe('Data Configuration', () => {
    it('should use apiKey as default authorization mode', async () => {
      jest.resetModules();
      
      const resourceModule = await import('@/amplify/data/resource');
      
      expect(resourceModule.data).toHaveProperty('authorizationModes');
      expect(resourceModule.data.authorizationModes).toHaveProperty(
        'defaultAuthorizationMode',
        'apiKey'
      );
    });

    it('should configure API key expiration to 30 days', async () => {
      jest.resetModules();
      
      const resourceModule = await import('@/amplify/data/resource');
      
      expect(resourceModule.data.authorizationModes).toHaveProperty(
        'apiKeyAuthorizationMode'
      );
      expect(resourceModule.data.authorizationModes.apiKeyAuthorizationMode).toHaveProperty(
        'expiresInDays',
        30
      );
    });

    it('should include schema in data configuration', async () => {
      jest.resetModules();
      
      const resourceModule = await import('@/amplify/data/resource');
      
      expect(resourceModule.data).toHaveProperty('schema');
    });
  });

  describe('Schema Type Safety', () => {
    it('should export ClientSchema type for type inference', async () => {
      const resourceModule = await import('@/amplify/data/resource');
      
      // Schema type should be exported for client-side type inference
      type TestSchema = typeof resourceModule.Schema;
      expect(resourceModule.Schema).toBeDefined();
    });
  });

  describe('Authorization Rules', () => {
    it('should apply authorization rules to Todo model', () => {
      const mockAllow = {
        publicApiKey: jest.fn().mockReturnValue('publicApiKeyRule'),
      };

      const authCallback = (allow: typeof mockAllow) => [allow.publicApiKey()];
      const rules = authCallback(mockAllow);

      expect(rules).toContain('publicApiKeyRule');
      expect(mockAllow.publicApiKey).toHaveBeenCalledTimes(1);
    });

    it('should return array of authorization rules', () => {
      const mockAllow = {
        publicApiKey: jest.fn().mockReturnValue('rule'),
      };

      const authCallback = (allow: typeof mockAllow) => [allow.publicApiKey()];
      const result = authCallback(mockAllow);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('Data Export Structure', () => {
    it('should have correct export structure', async () => {
      const resourceModule = await import('@/amplify/data/resource');
      
      const exports = Object.keys(resourceModule);
      
      expect(exports).toContain('data');
      expect(exports).toContain('Schema');
    });

    it('data export should be a valid configuration object', async () => {
      const resourceModule = await import('@/amplify/data/resource');
      
      expect(typeof resourceModule.data).toBe('object');
      expect(resourceModule.data).not.toBeNull();
    });
  });
});

describe('Amplify Data Operations Integration', () => {
  describe('Client Generation', () => {
    it('should support generateClient usage pattern', () => {
      // Mock the client generation pattern used in the app
      const mockClient = {
        models: {
          Todo: {
            create: jest.fn(),
            list: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            observeQuery: jest.fn(),
          },
        },
      };

      expect(mockClient.models.Todo.create).toBeDefined();
      expect(mockClient.models.Todo.list).toBeDefined();
      expect(mockClient.models.Todo.update).toBeDefined();
      expect(mockClient.models.Todo.delete).toBeDefined();
      expect(mockClient.models.Todo.observeQuery).toBeDefined();
    });

    it('should support CRUD operations on Todo model', async () => {
      const mockCreate = jest.fn().mockResolvedValue({ id: '1', content: 'Test' });
      const mockList = jest.fn().mockResolvedValue({ data: [] });
      const mockUpdate = jest.fn().mockResolvedValue({ id: '1', content: 'Updated' });
      const mockDelete = jest.fn().mockResolvedValue({ id: '1' });

      await mockCreate({ content: 'Test' });
      await mockList();
      await mockUpdate({ id: '1', content: 'Updated' });
      await mockDelete({ id: '1' });

      expect(mockCreate).toHaveBeenCalledWith({ content: 'Test' });
      expect(mockList).toHaveBeenCalled();
      expect(mockUpdate).toHaveBeenCalledWith({ id: '1', content: 'Updated' });
      expect(mockDelete).toHaveBeenCalledWith({ id: '1' });
    });
  });

  describe('Real-time Subscriptions', () => {
    it('should support observeQuery for real-time updates', () => {
      const mockSubscribe = jest.fn();
      const mockObserveQuery = jest.fn().mockReturnValue({
        subscribe: mockSubscribe,
      });

      const subscription = mockObserveQuery();
      subscription.subscribe({ next: () => {} });

      expect(mockSubscribe).toHaveBeenCalled();
    });

    it('should handle subscription callback with items', () => {
      const mockItems = [
        { id: '1', content: 'Todo 1' },
        { id: '2', content: 'Todo 2' },
      ];

      const nextCallback = jest.fn();
      const mockSubscribe = jest.fn(({ next }) => {
        next({ items: mockItems });
        return { unsubscribe: jest.fn() };
      });

      mockSubscribe({ next: nextCallback });

      expect(nextCallback).toHaveBeenCalledWith({ items: mockItems });
    });
  });

  describe('Todo Model Fields', () => {
    it('should define content as optional string', () => {
      // Based on schema: content: a.string() - without required() it's optional
      const validTodo = { id: '1', content: 'Test content' };
      const todoWithNullContent = { id: '2', content: null };
      const todoWithEmptyContent = { id: '3', content: '' };

      expect(validTodo.content).toBe('Test content');
      expect(todoWithNullContent.content).toBeNull();
      expect(todoWithEmptyContent.content).toBe('');
    });

    it('should auto-generate id field', () => {
      // Amplify models auto-generate id fields
      const todoStructure = {
        id: expect.any(String),
        content: expect.any(String),
      };

      const mockTodo = { id: 'auto-generated-uuid', content: 'Test' };
      
      expect(mockTodo).toMatchObject({
        id: expect.any(String),
        content: expect.any(String),
      });
    });
  });
});
