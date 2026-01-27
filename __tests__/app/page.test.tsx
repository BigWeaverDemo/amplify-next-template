import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { generateClient } from 'aws-amplify/data';

// Mock the module before importing the component
jest.mock('aws-amplify/data');
jest.mock('aws-amplify', () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

// Create mock functions
const mockSubscribe = jest.fn();
const mockObserveQuery = jest.fn(() => ({
  subscribe: mockSubscribe,
}));
const mockCreate = jest.fn();

const mockClient = {
  models: {
    Todo: {
      observeQuery: mockObserveQuery,
      create: mockCreate,
    },
  },
};

(generateClient as jest.Mock).mockReturnValue(mockClient);

// Now import the component after mocks are set up
import App from '@/app/page';

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render the main heading', () => {
      render(<App />);
      expect(screen.getByRole('heading', { name: /my todos/i })).toBeInTheDocument();
    });

    it('should render the "new" button', () => {
      render(<App />);
      expect(screen.getByRole('button', { name: /\+ new/i })).toBeInTheDocument();
    });

    it('should render the success message', () => {
      render(<App />);
      expect(screen.getByText(/app successfully hosted/i)).toBeInTheDocument();
    });

    it('should render the tutorial link', () => {
      render(<App />);
      const link = screen.getByRole('link', { name: /review next steps of this tutorial/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute(
        'href',
        'https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/'
      );
    });

    it('should render an empty todo list initially', () => {
      render(<App />);
      const list = screen.getByRole('list');
      expect(list).toBeInTheDocument();
      expect(list.children.length).toBe(0);
    });
  });

  describe('listTodos() function behavior', () => {
    it('should call observeQuery on component mount', () => {
      render(<App />);
      expect(mockObserveQuery).toHaveBeenCalled();
    });

    it('should subscribe to the observeQuery observable', () => {
      render(<App />);
      expect(mockSubscribe).toHaveBeenCalled();
    });

    it('should display todos when data is received from subscription', async () => {
      // Capture the subscription callback
      let subscriptionCallback: ((data: { items: Array<{ id: string; content: string }> }) => void) | null = null;
      mockSubscribe.mockImplementation((handlers: { next: (data: { items: Array<{ id: string; content: string }> }) => void }) => {
        subscriptionCallback = handlers.next;
      });

      render(<App />);

      // Simulate receiving data from the subscription
      if (subscriptionCallback) {
        subscriptionCallback({
          items: [
            { id: '1', content: 'Test Todo 1' },
            { id: '2', content: 'Test Todo 2' },
          ],
        });
      }

      await waitFor(() => {
        expect(screen.getByText('Test Todo 1')).toBeInTheDocument();
        expect(screen.getByText('Test Todo 2')).toBeInTheDocument();
      });
    });

    it('should update todos when subscription receives new data', async () => {
      let subscriptionCallback: ((data: { items: Array<{ id: string; content: string }> }) => void) | null = null;
      mockSubscribe.mockImplementation((handlers: { next: (data: { items: Array<{ id: string; content: string }> }) => void }) => {
        subscriptionCallback = handlers.next;
      });

      render(<App />);

      // First update
      if (subscriptionCallback) {
        subscriptionCallback({
          items: [{ id: '1', content: 'Initial Todo' }],
        });
      }

      await waitFor(() => {
        expect(screen.getByText('Initial Todo')).toBeInTheDocument();
      });

      // Second update
      if (subscriptionCallback) {
        subscriptionCallback({
          items: [
            { id: '1', content: 'Initial Todo' },
            { id: '2', content: 'New Todo' },
          ],
        });
      }

      await waitFor(() => {
        expect(screen.getByText('Initial Todo')).toBeInTheDocument();
        expect(screen.getByText('New Todo')).toBeInTheDocument();
      });
    });
  });

  describe('createTodo() function behavior', () => {
    it('should call window.prompt when "new" button is clicked', () => {
      const mockPrompt = jest.spyOn(window, 'prompt').mockReturnValue('New Todo');
      
      render(<App />);
      const newButton = screen.getByRole('button', { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockPrompt).toHaveBeenCalledWith('Todo content');
      mockPrompt.mockRestore();
    });

    it('should create a todo with the prompted content', () => {
      jest.spyOn(window, 'prompt').mockReturnValue('My New Todo');
      
      render(<App />);
      const newButton = screen.getByRole('button', { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledWith({ content: 'My New Todo' });
    });

    it('should create a todo with null content when prompt is cancelled', () => {
      jest.spyOn(window, 'prompt').mockReturnValue(null);
      
      render(<App />);
      const newButton = screen.getByRole('button', { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledWith({ content: null });
    });

    it('should create a todo with empty string when user submits empty prompt', () => {
      jest.spyOn(window, 'prompt').mockReturnValue('');
      
      render(<App />);
      const newButton = screen.getByRole('button', { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledWith({ content: '' });
    });
  });

  describe('User Interaction Flows', () => {
    it('should allow creating multiple todos', () => {
      const promptValues = ['Todo 1', 'Todo 2', 'Todo 3'];
      let promptIndex = 0;
      jest.spyOn(window, 'prompt').mockImplementation(() => promptValues[promptIndex++]);
      
      render(<App />);
      const newButton = screen.getByRole('button', { name: /\+ new/i });

      fireEvent.click(newButton);
      fireEvent.click(newButton);
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledTimes(3);
      expect(mockCreate).toHaveBeenNthCalledWith(1, { content: 'Todo 1' });
      expect(mockCreate).toHaveBeenNthCalledWith(2, { content: 'Todo 2' });
      expect(mockCreate).toHaveBeenNthCalledWith(3, { content: 'Todo 3' });
    });

    it('should display todos with correct list item keys', async () => {
      let subscriptionCallback: ((data: { items: Array<{ id: string; content: string }> }) => void) | null = null;
      mockSubscribe.mockImplementation((handlers: { next: (data: { items: Array<{ id: string; content: string }> }) => void }) => {
        subscriptionCallback = handlers.next;
      });

      render(<App />);

      if (subscriptionCallback) {
        subscriptionCallback({
          items: [
            { id: 'unique-id-1', content: 'Todo Item 1' },
            { id: 'unique-id-2', content: 'Todo Item 2' },
          ],
        });
      }

      await waitFor(() => {
        const listItems = screen.getAllByRole('listitem');
        expect(listItems).toHaveLength(2);
        expect(listItems[0]).toHaveTextContent('Todo Item 1');
        expect(listItems[1]).toHaveTextContent('Todo Item 2');
      });
    });

    it('should render todo content with special characters', async () => {
      let subscriptionCallback: ((data: { items: Array<{ id: string; content: string }> }) => void) | null = null;
      mockSubscribe.mockImplementation((handlers: { next: (data: { items: Array<{ id: string; content: string }> }) => void }) => {
        subscriptionCallback = handlers.next;
      });

      render(<App />);

      if (subscriptionCallback) {
        subscriptionCallback({
          items: [
            { id: '1', content: 'Todo with <special> & "characters"' },
          ],
        });
      }

      await waitFor(() => {
        expect(screen.getByText('Todo with <special> & "characters"')).toBeInTheDocument();
      });
    });
  });
});
