import '@testing-library/jest-dom';

// Mock next/font/google
jest.mock('next/font/google', () => ({
  Inter: () => ({
    className: 'mocked-inter-font',
  }),
}));

// Mock amplify_outputs.json
jest.mock('@/amplify_outputs.json', () => ({}), { virtual: true });

// Mock aws-amplify
jest.mock('aws-amplify', () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

// Mock aws-amplify/data
jest.mock('aws-amplify/data', () => ({
  generateClient: jest.fn(() => ({
    models: {
      Todo: {
        observeQuery: jest.fn(() => ({
          subscribe: jest.fn(),
        })),
        create: jest.fn(),
      },
    },
  })),
}));

// Mock window.prompt
Object.defineProperty(window, 'prompt', {
  writable: true,
  value: jest.fn(),
});
