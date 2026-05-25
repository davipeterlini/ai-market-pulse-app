import { describe, it, expect, vi } from "vitest";
import { render, screen } from "../utils/test-utils";
import { Header } from "../../src/components/layout/Header";

describe("Header", () => {
  it("renders the app name", () => {
    render(<Header />);
    expect(screen.getByText("AI Market Pulse")).toBeInTheDocument();
  });

  it("renders sign out button", () => {
    render(<Header />);
    expect(screen.getByText("Sair")).toBeInTheDocument();
  });
});