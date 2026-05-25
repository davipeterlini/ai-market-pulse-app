import { describe, it, expect, vi } from "vitest";
import { render, screen } from "../utils/test-utils";
import { Sidebar } from "../../src/components/layout/Sidebar";

describe("Sidebar", () => {
  it("renders navigation items", () => {
    render(<Sidebar currentView="dashboard" onViewChange={vi.fn()} />);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Insights")).toBeInTheDocument();
    expect(screen.getByText("Learning")).toBeInTheDocument();
  });

  it("calls onViewChange when clicking an item", () => {
    const onViewChangeMock = vi.fn();
    render(<Sidebar currentView="dashboard" onViewChange={onViewChangeMock} />);

    const button = screen.getByText("Insights");
    button.click();
    expect(onViewChangeMock).toHaveBeenCalledWith("insights");
  });
});