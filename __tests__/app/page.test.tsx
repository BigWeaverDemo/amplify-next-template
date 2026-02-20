import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockCreate = jest.fn();
let subscribeHandler: { next: (data: unknown) => void } | null = null;

jest.mock("aws-amplify", () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

jest.mock("aws-amplify/data", () => {
  return {
    generateClient: () => ({
      models: {
        Todo: {
          observeQuery: () => ({
            subscribe: (handler: { next: (data: unknown) => void }) => {
              subscribeHandler = handler;
              handler.next({ items: [] });
              return { unsubscribe: jest.fn() };
            },
          }),
          create: (...args: unknown[]) => mockCreate(...args),
        },
      },
    }),
  };
});

jest.mock("@aws-amplify/ui-react/styles.css", () => ({}));

import App from "@/app/page";

describe("App (page.tsx)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    subscribeHandler = null;
  });

  it("renders heading 'My todos'", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /my todos/i })).toBeInTheDocument();
  });

  it("renders '+ new' button", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /\+ new/i })).toBeInTheDocument();
  });

  it("renders the success/welcome message text", () => {
    render(<App />);
    expect(
      screen.getByText(/App successfully hosted/i)
    ).toBeInTheDocument();
  });

  it("renders the 'Review next steps' link with correct href", () => {
    render(<App />);
    const link = screen.getByRole("link", { name: /review next steps/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      "href",
      "https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/"
    );
  });

  it("displays todos when observeQuery emits data", async () => {
    render(<App />);

    await act(async () => {
      subscribeHandler?.next({ items: [{ id: "1", content: "Test todo" }] });
    });

    expect(screen.getByText("Test todo")).toBeInTheDocument();
  });

  it("clicking '+ new' button calls window.prompt then Todo.create", async () => {
    const user = userEvent.setup();
    window.prompt = jest.fn().mockReturnValue("My new todo");

    render(<App />);
    const button = screen.getByRole("button", { name: /\+ new/i });
    await user.click(button);

    expect(window.prompt).toHaveBeenCalledWith("Todo content");
    expect(mockCreate).toHaveBeenCalledWith({ content: "My new todo" });
  });
});
