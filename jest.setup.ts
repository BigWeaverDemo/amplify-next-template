import '@testing-library/jest-dom';

// Mock window.prompt for tests
Object.defineProperty(window, 'prompt', {
  writable: true,
  value: jest.fn(),
});

// Mock Next.js font
jest.mock('next/font/google', () => ({
  Inter: () => ({
    className: 'inter-mock-class',
    style: { fontFamily: 'Inter' },
  }),
}));

// Mock AWS Amplify
jest.mock('aws-amplify', () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

// Mock AWS Amplify data client
jest.mock('aws-amplify/data', () => ({
  generateClient: jest.fn(() => ({
    models: {
      Todo: {
        observeQuery: jest.fn(() => ({
          subscribe: jest.fn(({ next }) => {
            next({ items: [] });
            return { unsubscribe: jest.fn() };
          }),
        })),
        create: jest.fn(),
        list: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    },
  })),
}));

// Mock amplify_outputs.json
jest.mock('@/amplify_outputs.json', () => ({
  auth: {
    user_pool_id: 'test-pool-id',
    user_pool_client_id: 'test-client-id',
  },
  data: {
    url: 'https://test-api.appsync.amazonaws.com/graphql',
    api_key: 'test-api-key',
  },
}), { virtual: true });
