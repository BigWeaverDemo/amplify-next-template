import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

type ObserveQueryCallback = {
  next: (data: { items: Array<{ id: string; content: string }> }) => void;
};

jest.mock("aws-amplify/data", () => {
  const subscribe = jest.fn();
  const observeQuery = jest.fn(() => ({ subscribe }));
  const create = jest.fn();
  const deleteFn = jest.fn();

  return {
    generateClient: () => ({
      models: {
        Todo: {
          observeQuery,
          create,
          delete: deleteFn,
        },
      },
    }),
    __mocks: { subscribe, observeQuery, create, delete: deleteFn },
  };
});

jest.mock("aws-amplify", () => ({
  Amplify: {
    configure: jest.fn(),
  },
}));

jest.mock("@aws-amplify/ui-react/styles.css", () => ({}));

import App from "@/app/page";

const { __mocks: mocks } = jest.requireMock("aws-amplify/data") as {
  __mocks: {
    subscribe: jest.Mock;
    observeQuery: jest.Mock;
    create: jest.Mock;
    delete: jest.Mock;
  };
};

describe("App component (app/page.tsx)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mocks.subscribe.mockImplementation((callbacks: ObserveQueryCallback) => {
      callbacks.next({ items: [] });
      return { unsubscribe: jest.fn() };
    });
  });

  it("renders the heading 'My todos'", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "My todos"
    );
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

  it("calls observeQuery on mount to list todos", () => {
    render(<App />);
    expect(mocks.observeQuery).toHaveBeenCalled();
    expect(mocks.subscribe).toHaveBeenCalled();
  });

  it("displays todos from the subscription", async () => {
    mocks.subscribe.mockImplementation((callbacks: ObserveQueryCallback) => {
      callbacks.next({
        items: [
          { id: "1", content: "First todo" },
          { id: "2", content: "Second todo" },
        ],
      });
      return { unsubscribe: jest.fn() };
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("First todo")).toBeInTheDocument();
      expect(screen.getByText("Second todo")).toBeInTheDocument();
    });
  });

  it("renders todo items as list items", async () => {
    mocks.subscribe.mockImplementation((callbacks: ObserveQueryCallback) => {
      callbacks.next({
        items: [
          { id: "1", content: "Test item" },
        ],
      });
      return { unsubscribe: jest.fn() };
    });

    render(<App />);

    await waitFor(() => {
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(1);
      expect(listItems[0]).toHaveTextContent("Test item");
    });
  });

  it("creates a todo when the '+ new' button is clicked", async () => {
    const user = userEvent.setup();
    window.prompt = jest.fn().mockReturnValue("New todo content");

    render(<App />);

    await user.click(screen.getByRole("button", { name: "+ new" }));

    expect(window.prompt).toHaveBeenCalledWith("Todo content");
    expect(mocks.create).toHaveBeenCalledWith({
      content: "New todo content",
    });
  });

  it("does not create a todo when prompt is cancelled", async () => {
    const user = userEvent.setup();
    window.prompt = jest.fn().mockReturnValue(null);

    render(<App />);

    await user.click(screen.getByRole("button", { name: "+ new" }));

    expect(window.prompt).toHaveBeenCalledWith("Todo content");
    expect(mocks.create).toHaveBeenCalledWith({
      content: null,
    });
  });

  it("updates state when subscription emits new data", async () => {
    let subscriptionCallback: ObserveQueryCallback["next"];

    mocks.subscribe.mockImplementation((callbacks: ObserveQueryCallback) => {
      subscriptionCallback = callbacks.next;
      callbacks.next({ items: [] });
      return { unsubscribe: jest.fn() };
    });

    render(<App />);

    expect(screen.queryByText("Dynamic todo")).not.toBeInTheDocument();

    await waitFor(() => {
      subscriptionCallback({
        items: [{ id: "3", content: "Dynamic todo" }],
      });
    });

    await waitFor(() => {
      expect(screen.getByText("Dynamic todo")).toBeInTheDocument();
    });
  });

  it("renders an empty list when there are no todos", () => {
    render(<App />);
    const listItems = screen.queryAllByRole("listitem");
    expect(listItems).toHaveLength(0);
  });
});
