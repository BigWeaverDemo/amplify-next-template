import { render, screen } from "@testing-library/react";

jest.mock("next/font/google", () => ({
  Inter: () => ({ className: "mock-inter-font" }),
}));

import RootLayout from "@/app/layout";

describe("RootLayout component (app/layout.tsx)", () => {
  it("renders children correctly", () => {
    render(
      <RootLayout>
        <div data-testid="child-content">Hello World</div>
      </RootLayout>
    );

    expect(screen.getByTestId("child-content")).toBeInTheDocument();
    expect(screen.getByText("Hello World")).toBeInTheDocument();
  });

  it("renders an html element with lang='en'", () => {
    const { container } = render(
      <RootLayout>
        <p>Content</p>
      </RootLayout>
    );

    const htmlElement = container.querySelector("html");
    expect(htmlElement).toBeInTheDocument();
    expect(htmlElement).toHaveAttribute("lang", "en");
  });

  it("renders a body element", () => {
    const { container } = render(
      <RootLayout>
        <p>Content</p>
      </RootLayout>
    );

    const bodyElement = container.querySelector("body");
    expect(bodyElement).toBeInTheDocument();
  });

  it("applies the Inter font class to the body", () => {
    const { container } = render(
      <RootLayout>
        <p>Content</p>
      </RootLayout>
    );

    const bodyElement = container.querySelector("body");
    expect(bodyElement).toHaveClass("mock-inter-font");
  });

  it("renders multiple children", () => {
    render(
      <RootLayout>
        <div data-testid="first">First</div>
        <div data-testid="second">Second</div>
      </RootLayout>
    );

    expect(screen.getByTestId("first")).toBeInTheDocument();
    expect(screen.getByTestId("second")).toBeInTheDocument();
  });
});
