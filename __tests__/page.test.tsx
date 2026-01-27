import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { generateClient } from "aws-amplify/data";
import App from "@/app/page";

// Get the mocked generateClient
const mockGenerateClient = generateClient as jest.MockedFunction<
  typeof generateClient
>;

describe("App (Page) Component", () => {
  let mockSubscribe: jest.Mock;
  let mockCreate: jest.Mock;
  let mockObserveQuery: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    mockSubscribe = jest.fn();
    mockObserveQuery = jest.fn(() => ({
      subscribe: mockSubscribe,
    }));
    mockCreate = jest.fn();

    (mockGenerateClient as jest.Mock).mockReturnValue({
      models: {
        Todo: {
          observeQuery: mockObserveQuery,
          create: mockCreate,
        },
      },
    });
  });

  describe("Rendering", () => {
    it("should render the main heading", () => {
      render(<App />);

      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        "My todos"
      );
    });

    it('should render the "+ new" button', () => {
      render(<App />);

      expect(
        screen.getByRole("button", { name: /\+ new/i })
      ).toBeInTheDocument();
    });

    it("should render the success message", () => {
      render(<App />);

      expect(
        screen.getByText(/App successfully hosted/i)
      ).toBeInTheDocument();
    });

    it("should render the tutorial link", () => {
      render(<App />);

      const link = screen.getByRole("link");
      expect(link).toHaveAttribute(
        "href",
        "https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/"
      );
      expect(link).toHaveTextContent("Review next steps of this tutorial.");
    });

    it("should render an empty todo list initially", () => {
      render(<App />);

      const list = screen.getByRole("list");
      expect(list).toBeInTheDocument();
      expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    });
  });

  describe("Todo List Subscription", () => {
    it("should subscribe to todo list on mount", () => {
      render(<App />);

      expect(mockObserveQuery).toHaveBeenCalledTimes(1);
      expect(mockSubscribe).toHaveBeenCalledTimes(1);
      expect(mockSubscribe).toHaveBeenCalledWith({
        next: expect.any(Function),
      });
    });

    it("should display todos when subscription receives data", async () => {
      mockSubscribe.mockImplementation(({ next }) => {
        next({
          items: [
            { id: "1", content: "Test Todo 1" },
            { id: "2", content: "Test Todo 2" },
          ],
        });
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText("Test Todo 1")).toBeInTheDocument();
        expect(screen.getByText("Test Todo 2")).toBeInTheDocument();
      });
    });

    it("should render each todo with correct key", async () => {
      mockSubscribe.mockImplementation(({ next }) => {
        next({
          items: [
            { id: "unique-id-1", content: "Todo A" },
            { id: "unique-id-2", content: "Todo B" },
          ],
        });
      });

      render(<App />);

      await waitFor(() => {
        const listItems = screen.getAllByRole("listitem");
        expect(listItems).toHaveLength(2);
      });
    });
  });

  describe("Create Todo Functionality", () => {
    it("should call window.prompt when create button is clicked", () => {
      const mockPrompt = jest.fn();
      window.prompt = mockPrompt;

      render(<App />);

      const createButton = screen.getByRole("button", { name: /\+ new/i });
      fireEvent.click(createButton);

      expect(mockPrompt).toHaveBeenCalledWith("Todo content");
    });

    it("should call Todo.create with prompt result", () => {
      const mockPrompt = jest.fn().mockReturnValue("New Todo Content");
      window.prompt = mockPrompt;

      render(<App />);

      const createButton = screen.getByRole("button", { name: /\+ new/i });
      fireEvent.click(createButton);

      expect(mockCreate).toHaveBeenCalledWith({
        content: "New Todo Content",
      });
    });

    it("should call Todo.create with null when prompt is cancelled", () => {
      const mockPrompt = jest.fn().mockReturnValue(null);
      window.prompt = mockPrompt;

      render(<App />);

      const createButton = screen.getByRole("button", { name: /\+ new/i });
      fireEvent.click(createButton);

      expect(mockCreate).toHaveBeenCalledWith({
        content: null,
      });
    });
  });

  describe("Accessibility", () => {
    it("should have a main landmark", () => {
      render(<App />);

      expect(screen.getByRole("main")).toBeInTheDocument();
    });

    it("should have properly structured heading hierarchy", () => {
      render(<App />);

      const heading = screen.getByRole("heading", { level: 1 });
      expect(heading).toBeInTheDocument();
    });
  });
});
