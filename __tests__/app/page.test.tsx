import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";

// Mock aws-amplify before importing the component
const mockSubscribe = jest.fn();
const mockObserveQuery = jest.fn(() => ({
  subscribe: mockSubscribe,
}));
const mockCreate = jest.fn();

jest.mock("aws-amplify/data", () => ({
  generateClient: jest.fn(() => ({
    models: {
      Todo: {
        observeQuery: mockObserveQuery,
        create: mockCreate,
      },
    },
  })),
}));

jest.mock("aws-amplify", () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

jest.mock("@aws-amplify/ui-react/styles.css", () => ({}));

import App from "@/app/page";

describe("App Component (page.tsx)", () => {
  let subscriberCallback: ((data: { items: Array<{ id: string; content: string }> }) => void) | null;

  beforeEach(() => {
    jest.clearAllMocks();
    subscriberCallback = null;

    mockSubscribe.mockImplementation(({ next }) => {
      subscriberCallback = next;
      return { unsubscribe: jest.fn() };
    });
  });

  describe("Rendering and initial state", () => {
    it("renders the heading 'My todos'", () => {
      render(<App />);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("My todos");
    });

    it("renders the '+ new' button", () => {
      render(<App />);
      expect(screen.getByRole("button", { name: "+ new" })).toBeInTheDocument();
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
        name: /Review next steps of this tutorial/i,
      });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute(
        "href",
        "https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/"
      );
    });

    it("renders an empty list initially", () => {
      render(<App />);
      const list = screen.getByRole("list");
      expect(list).toBeInTheDocument();
      expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    });
  });

  describe("listTodos function", () => {
    it("calls observeQuery on mount", () => {
      render(<App />);
      expect(mockObserveQuery).toHaveBeenCalled();
    });

    it("subscribes to observeQuery results", () => {
      render(<App />);
      expect(mockSubscribe).toHaveBeenCalledWith({
        next: expect.any(Function),
      });
    });

    it("updates state when observeQuery emits data", async () => {
      render(<App />);

      await act(async () => {
        subscriberCallback!({
          items: [
            { id: "1", content: "Test Todo 1" },
            { id: "2", content: "Test Todo 2" },
          ],
        });
      });

      expect(screen.getByText("Test Todo 1")).toBeInTheDocument();
      expect(screen.getByText("Test Todo 2")).toBeInTheDocument();
      expect(screen.getAllByRole("listitem")).toHaveLength(2);
    });

    it("replaces previous todos when new data is emitted", async () => {
      render(<App />);

      await act(async () => {
        subscriberCallback!({
          items: [{ id: "1", content: "First Todo" }],
        });
      });

      expect(screen.getAllByRole("listitem")).toHaveLength(1);

      await act(async () => {
        subscriberCallback!({
          items: [
            { id: "1", content: "First Todo" },
            { id: "2", content: "Second Todo" },
          ],
        });
      });

      expect(screen.getAllByRole("listitem")).toHaveLength(2);
      expect(screen.getByText("First Todo")).toBeInTheDocument();
      expect(screen.getByText("Second Todo")).toBeInTheDocument();
    });

    it("handles empty data emission", async () => {
      render(<App />);

      await act(async () => {
        subscriberCallback!({ items: [] });
      });

      expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    });
  });

  describe("createTodo function", () => {
    it("calls window.prompt when '+ new' button is clicked", () => {
      const promptSpy = jest.spyOn(window, "prompt").mockReturnValue("New Todo");
      render(<App />);

      fireEvent.click(screen.getByRole("button", { name: "+ new" }));

      expect(promptSpy).toHaveBeenCalledWith("Todo content");
      promptSpy.mockRestore();
    });

    it("calls Todo.create with the prompt value", () => {
      const promptSpy = jest.spyOn(window, "prompt").mockReturnValue("My New Todo");
      render(<App />);

      fireEvent.click(screen.getByRole("button", { name: "+ new" }));

      expect(mockCreate).toHaveBeenCalledWith({
        content: "My New Todo",
      });
      promptSpy.mockRestore();
    });

    it("calls Todo.create with null when prompt is cancelled", () => {
      const promptSpy = jest.spyOn(window, "prompt").mockReturnValue(null);
      render(<App />);

      fireEvent.click(screen.getByRole("button", { name: "+ new" }));

      expect(mockCreate).toHaveBeenCalledWith({
        content: null,
      });
      promptSpy.mockRestore();
    });
  });

  describe("UI interactions", () => {
    it("renders todo items with their content as text", async () => {
      render(<App />);

      await act(async () => {
        subscriberCallback!({
          items: [
            { id: "abc-123", content: "Buy groceries" },
            { id: "def-456", content: "Walk the dog" },
            { id: "ghi-789", content: "Write tests" },
          ],
        });
      });

      const items = screen.getAllByRole("listitem");
      expect(items).toHaveLength(3);
      expect(items[0]).toHaveTextContent("Buy groceries");
      expect(items[1]).toHaveTextContent("Walk the dog");
      expect(items[2]).toHaveTextContent("Write tests");
    });

    it("clicking '+ new' button triggers createTodo", () => {
      const promptSpy = jest.spyOn(window, "prompt").mockReturnValue("Test");
      render(<App />);

      const button = screen.getByRole("button", { name: "+ new" });
      fireEvent.click(button);

      expect(promptSpy).toHaveBeenCalled();
      expect(mockCreate).toHaveBeenCalled();
      promptSpy.mockRestore();
    });
  });
});
