import {render, screen} from "@testing-library/react";
import {axe} from "vitest-axe";
import {describe, expect, it} from "vitest";

import {Dashboard} from "@/components/Dashboard";
import type {PublicDashboardSnapshot} from "@/lib/dashboard";

const snapshot: PublicDashboardSnapshot = {
  schema_version: 2,
  privacy: "public",
  data_kind: "synthetic",
  generated_month: "2026-07",
  summary: {
    insufficient_data: false,
    attempts_band: "25-49",
    capture_coverage_band: "75-99%",
    delegated_tokens_band: "1M-9M",
  },
  providers: [
    {
      provider: "opencode",
      attempts_band: "10-24",
      capture_coverage_band: "75-99%",
      delegated_tokens_band: "1M-9M",
    },
  ],
  months: [
    {
      month: "2026-07",
      attempts_band: "25-49",
      capture_coverage_band: "75-99%",
      delegated_tokens_band: "1M-9M",
    },
  ],
};

describe("Dashboard", () => {
  it("has no automated accessibility violations", async () => {
    const {container} = render(<Dashboard snapshot={snapshot} />);
    const results = await axe(container, {rules: {"color-contrast": {enabled: false}}});
    expect(results.violations).toEqual([]);
  });

  it("labels synthetic data and renders bands without detailed telemetry", () => {
    render(<Dashboard snapshot={snapshot} />);

    expect(screen.getByRole("heading", {name: "Delegation Overview"})).toBeInTheDocument();
    expect(screen.getByText("Synthetic demo data")).toBeInTheDocument();
    expect(screen.getByTestId("attempts-band")).toHaveTextContent("25-49");
    expect(screen.getByTestId("coverage-band")).toHaveTextContent("75-99%");
    expect(screen.getByTestId("tokens-band")).toHaveTextContent("1M-9M");
    expect(screen.getByText("opencode")).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: /billing/i})).not.toBeInTheDocument();
    expect(screen.queryByText(/raw model/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/recent attempt/i)).not.toBeInTheDocument();
  });
});
