import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardMetric } from "@/components/admin/DashboardMetric";

describe("DashboardMetric", () => {
  it("presents the real value and period under a named metric", () => {
    render(<DashboardMetric label="Visitors" value="12" detail="Last 7 days" icon={<span>Icon</span>} />);

    expect(screen.getByRole("article", { name: "Visitors" })).toHaveTextContent("12");
    expect(screen.getByText("Last 7 days")).toBeInTheDocument();
    expect(screen.getByText("Icon").parentElement).toHaveAttribute("aria-hidden", "true");
  });
});
