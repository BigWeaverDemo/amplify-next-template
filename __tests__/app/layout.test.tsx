import { render, screen } from "@testing-library/react";

jest.mock("next/font/google", () => ({
  Inter: () => ({
    className: "mock-inter-font",
  }),
}));

import RootLayout from "@/app/layout";

describe("RootLayout (layout.tsx)", () => {
  it("renders children passed to it", () => {
    render(<RootLayout><p>Test child</p></RootLayout>);
    expect(screen.getByText("Test child")).toBeInTheDocument();
  });

  it("renders html element with lang='en'", () => {
    const { container } = render(<RootLayout><p>Content</p></RootLayout>);
    const html = container.querySelector("html");
    expect(html).toBeInTheDocument();
    expect(html).toHaveAttribute("lang", "en");
  });

  it("renders body element", () => {
    const { container } = render(<RootLayout><p>Content</p></RootLayout>);
    const body = container.querySelector("body");
    expect(body).toBeInTheDocument();
  });
});
