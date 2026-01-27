import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { generateClient } from 'aws-amplify/data';

// Component under test
import App from '@/app/page';

// Mock the generateClient from aws-amplify/data
jest.mock('aws-amplify/data');

describe('App Component', () => {
  const mockSubscribe = jest.fn();
  const mockObserveQuery = jest.fn();
  const mockCreate = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mock implementation
    mockSubscribe.mockImplementation(({ next }) => {
      next({ items: [] });
      return { unsubscribe: jest.fn() };
    });
    
    mockObserveQuery.mockReturnValue({
      subscribe: mockSubscribe,
    });
    
    (generateClient as jest.Mock).mockReturnValue({
      models: {
        Todo: {
          observeQuery: mockObserveQuery,
          create: mockCreate,
        },
      },
    });
  });

  describe('Rendering', () => {
    it('renders the main heading', () => {
      render(<App />);
      
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('My todos');
    });

    it('renders the new todo button', () => {
      render(<App />);
      
      const button = screen.getByRole('button', { name: /\+ new/i });
      expect(button).toBeInTheDocument();
    });

    it('renders the success message', () => {
      render(<App />);
      
      expect(screen.getByText(/App successfully hosted/i)).toBeInTheDocument();
    });

    it('renders the tutorial link', () => {
      render(<App />);
      
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', expect.stringContaining('docs.amplify.aws'));
    });
  });

  describe('Data Fetching', () => {
    it('subscribes to todo list on mount', () => {
      render(<App />);
      
      expect(mockObserveQuery).toHaveBeenCalled();
      expect(mockSubscribe).toHaveBeenCalled();
    });

    it('displays todos when data is loaded', async () => {
      const mockTodos = [
        { id: '1', content: 'Test Todo 1' },
        { id: '2', content: 'Test Todo 2' },
      ];

      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: mockTodos });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Test Todo 1')).toBeInTheDocument();
        expect(screen.getByText('Test Todo 2')).toBeInTheDocument();
      });
    });

    it('renders empty list when no todos exist', () => {
      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: [] });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      const listItems = screen.queryAllByRole('listitem');
      expect(listItems).toHaveLength(0);
    });
  });

  describe('Todo Creation', () => {
    it('calls create when button is clicked with content', async () => {
      const mockPrompt = jest.fn().mockReturnValue('New Todo');
      window.prompt = mockPrompt;

      render(<App />);

      const button = screen.getByRole('button', { name: /\+ new/i });
      fireEvent.click(button);

      expect(mockPrompt).toHaveBeenCalledWith('Todo content');
      expect(mockCreate).toHaveBeenCalledWith({
        content: 'New Todo',
      });
    });

    it('calls create with null when prompt is cancelled', async () => {
      const mockPrompt = jest.fn().mockReturnValue(null);
      window.prompt = mockPrompt;

      render(<App />);

      const button = screen.getByRole('button', { name: /\+ new/i });
      fireEvent.click(button);

      expect(mockPrompt).toHaveBeenCalledWith('Todo content');
      expect(mockCreate).toHaveBeenCalledWith({
        content: null,
      });
    });

    it('calls create with empty string when prompt is empty', async () => {
      const mockPrompt = jest.fn().mockReturnValue('');
      window.prompt = mockPrompt;

      render(<App />);

      const button = screen.getByRole('button', { name: /\+ new/i });
      fireEvent.click(button);

      expect(mockCreate).toHaveBeenCalledWith({
        content: '',
      });
    });
  });

  describe('List Rendering', () => {
    it('renders todos with correct keys', async () => {
      const mockTodos = [
        { id: 'unique-id-1', content: 'First Todo' },
        { id: 'unique-id-2', content: 'Second Todo' },
      ];

      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: mockTodos });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        const listItems = screen.getAllByRole('listitem');
        expect(listItems).toHaveLength(2);
      });
    });

    it('handles todos with empty content', async () => {
      const mockTodos = [
        { id: '1', content: '' },
        { id: '2', content: null },
      ];

      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: mockTodos });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        const listItems = screen.getAllByRole('listitem');
        expect(listItems).toHaveLength(2);
      });
    });
  });

  describe('Accessibility', () => {
    it('has a main element as the root', () => {
      render(<App />);
      
      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    it('uses semantic list elements for todos', async () => {
      const mockTodos = [{ id: '1', content: 'Test' }];

      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: mockTodos });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByRole('list')).toBeInTheDocument();
        expect(screen.getByRole('listitem')).toBeInTheDocument();
      });
    });
  });
});
