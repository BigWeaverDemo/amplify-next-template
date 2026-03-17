import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Store the subscribe callback so tests can trigger data emission
type SubscribeCallback = (data: { items: Array<{ id: string; content: string }> }) => void;
let subscribeCallback: SubscribeCallback | null = null;

const mockCreate = jest.fn();
const mockSubscribe = jest.fn();
const mockObserveQuery = jest.fn();

jest.mock("aws-amplify", () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

jest.mock("aws-amplify/data", () => ({
  generateClient: () => ({
    models: {
      Todo: {
        observeQuery: (...args: unknown[]) => {
          mockObserveQuery(...args);
          return {
            subscribe: (handler: { next: SubscribeCallback }) => {
              mockSubscribe(handler);
              subscribeCallback = handler.next;
            },
          };
        },
        create: (...args: unknown[]) => mockCreate(...args),
      },
    },
  }),
}));

jest.mock("@aws-amplify/ui-react/styles.css", () => ({}));

import App from "@/app/page";

describe("App (page.tsx)", () => {
  beforeEach(() => {
    subscribeCallback = null;
    mockObserveQuery.mockClear();
    mockSubscribe.mockClear();
    mockCreate.mockClear();
  });

  it("renders the heading 'My todos'", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("My todos");
  });

  it("renders the '+ new' button", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: "+ new" })).toBeInTheDocument();
  });

  it("renders the tutorial link with correct href", () => {
    render(<App />);
    const link = screen.getByRole("link", { name: /review next steps/i });
    expect(link).toHaveAttribute(
      "href",
      "https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/"
    );
  });

  it("renders the success message text", () => {
    render(<App />);
    expect(screen.getByText(/App successfully hosted/)).toBeInTheDocument();
  });

  it("calls observeQuery and subscribes on mount", () => {
    render(<App />);
    expect(mockObserveQuery).toHaveBeenCalled();
    expect(mockSubscribe).toHaveBeenCalled();
  });

  it("displays todo items when subscription callback emits data", () => {
    render(<App />);
    expect(subscribeCallback).not.toBeNull();

    act(() => {
      subscribeCallback!({
        items: [
          { id: "1", content: "Test todo" },
          { id: "2", content: "Another todo" },
        ],
      });
    });

    expect(screen.getByText("Test todo")).toBeInTheDocument();
    expect(screen.getByText("Another todo")).toBeInTheDocument();
  });

  it("calls window.prompt and Todo.create when '+ new' button is clicked", async () => {
    const user = userEvent.setup();
    jest.spyOn(window, "prompt").mockReturnValue("My new todo");

    render(<App />);
    await user.click(screen.getByRole("button", { name: "+ new" }));

    expect(window.prompt).toHaveBeenCalledWith("Todo content");
    expect(mockCreate).toHaveBeenCalledWith({ content: "My new todo" });

    (window.prompt as jest.Mock).mockRestore();
  });
});
