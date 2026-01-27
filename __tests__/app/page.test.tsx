import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "@/app/page";

const mockSubscribe = jest.fn();
const mockObserveQuery = jest.fn(() => ({
  subscribe: mockSubscribe,
}));
const mockCreate = jest.fn();

jest.mock("aws-amplify/data", () => ({
  generateClient: () => ({
    models: {
      Todo: {
        observeQuery: mockObserveQuery,
        create: mockCreate,
      },
    },
  }),
}));

jest.mock("aws-amplify", () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

jest.mock("@/amplify_outputs.json", () => ({}), { virtual: true });

jest.mock("@aws-amplify/ui-react/styles.css", () => ({}), { virtual: true });
jest.mock("./../app/app.css", () => ({}), { virtual: true });

describe("App Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSubscribe.mockImplementation(({ next }) => {
      next({ items: [] });
      return { unsubscribe: jest.fn() };
    });
  });

  describe("Rendering", () => {
    it("renders the main heading", () => {
      render(<App />);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        "My todos"
      );
    });

    it("renders the 'new' button", () => {
      render(<App />);
      expect(screen.getByRole("button", { name: /\+ new/i })).toBeInTheDocument();
    });

    it("renders the success message", () => {
      render(<App />);
      expect(
        screen.getByText(/App successfully hosted/i)
      ).toBeInTheDocument();
    });

    it("renders the tutorial link", () => {
      render(<App />);
      const link = screen.getByRole("link", {
        name: /review next steps/i,
      });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute(
        "href",
        "https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/"
      );
    });

    it("renders an empty todo list initially", () => {
      render(<App />);
      const list = screen.getByRole("list");
      expect(list).toBeInTheDocument();
      expect(list.querySelectorAll("li")).toHaveLength(0);
    });
  });

  describe("listTodos function behavior", () => {
    it("calls observeQuery on mount to subscribe to todos", () => {
      render(<App />);
      expect(mockObserveQuery).toHaveBeenCalled();
      expect(mockSubscribe).toHaveBeenCalled();
    });

    it("updates todos state when subscription receives data", async () => {
      const mockTodos = [
        { id: "1", content: "Test Todo 1" },
        { id: "2", content: "Test Todo 2" },
      ];

      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: mockTodos });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText("Test Todo 1")).toBeInTheDocument();
        expect(screen.getByText("Test Todo 2")).toBeInTheDocument();
      });
    });

    it("renders todo items with correct keys", async () => {
      const mockTodos = [
        { id: "unique-id-1", content: "First Todo" },
        { id: "unique-id-2", content: "Second Todo" },
      ];

      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: mockTodos });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        const listItems = screen.getAllByRole("listitem");
        expect(listItems).toHaveLength(2);
      });
    });

    it("handles empty todo list from subscription", async () => {
      mockSubscribe.mockImplementation(({ next }) => {
        next({ items: [] });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        const list = screen.getByRole("list");
        expect(list.querySelectorAll("li")).toHaveLength(0);
      });
    });

    it("handles subscription updates with new todos", async () => {
      let subscriptionCallback: (data: { items: Array<{ id: string; content: string }> }) => void;

      mockSubscribe.mockImplementation(({ next }) => {
        subscriptionCallback = next;
        next({ items: [] });
        return { unsubscribe: jest.fn() };
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByRole("list").querySelectorAll("li")).toHaveLength(0);
      });

      subscriptionCallback!({ items: [{ id: "new-1", content: "New Todo" }] });

      await waitFor(() => {
        expect(screen.getByText("New Todo")).toBeInTheDocument();
      });
    });
  });

  describe("createTodo function behavior", () => {
    it("opens prompt when 'new' button is clicked", () => {
      const mockPrompt = jest.spyOn(window, "prompt").mockReturnValue("New Todo");

      render(<App />);
      const newButton = screen.getByRole("button", { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockPrompt).toHaveBeenCalledWith("Todo content");

      mockPrompt.mockRestore();
    });

    it("creates a new todo with the entered content", () => {
      const todoContent = "My new todo item";
      const mockPrompt = jest
        .spyOn(window, "prompt")
        .mockReturnValue(todoContent);

      render(<App />);
      const newButton = screen.getByRole("button", { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledWith({
        content: todoContent,
      });

      mockPrompt.mockRestore();
    });

    it("creates todo with null content when prompt is cancelled", () => {
      const mockPrompt = jest.spyOn(window, "prompt").mockReturnValue(null);

      render(<App />);
      const newButton = screen.getByRole("button", { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledWith({
        content: null,
      });

      mockPrompt.mockRestore();
    });

    it("creates todo with empty string when user enters nothing", () => {
      const mockPrompt = jest.spyOn(window, "prompt").mockReturnValue("");

      render(<App />);
      const newButton = screen.getByRole("button", { name: /\+ new/i });
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledWith({
        content: "",
      });

      mockPrompt.mockRestore();
    });
  });

  describe("User Interactions", () => {
    it("allows multiple todo creations", () => {
      const mockPrompt = jest
        .spyOn(window, "prompt")
        .mockReturnValueOnce("Todo 1")
        .mockReturnValueOnce("Todo 2");

      render(<App />);
      const newButton = screen.getByRole("button", { name: /\+ new/i });

      fireEvent.click(newButton);
      fireEvent.click(newButton);

      expect(mockCreate).toHaveBeenCalledTimes(2);
      expect(mockCreate).toHaveBeenNthCalledWith(1, { content: "Todo 1" });
      expect(mockCreate).toHaveBeenNthCalledWith(2, { content: "Todo 2" });

      mockPrompt.mockRestore();
    });
  });
});
