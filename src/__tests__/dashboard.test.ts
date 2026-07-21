import {describe, expect, it} from "vitest";

import {parseSnapshot, type PublicDashboardSnapshot} from "@/lib/dashboard";
import committedSnapshot from "@/data/usage.json";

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

describe("public dashboard data", () => {
  it("commits synthetic demo data rather than real aggregate telemetry", () => {
    expect(parseSnapshot(committedSnapshot).data_kind).toBe("synthetic");
  });

  it("accepts the public aggregate schema", () => {
    expect(parseSnapshot(snapshot)).toEqual(snapshot);
  });

  it("rejects the former detailed schema and unexpected attempt data", () => {
    expect(() => parseSnapshot({...snapshot, schema_version: 1})).toThrow(/schema version/i);
    expect(() => parseSnapshot({...snapshot, attempts: [{raw_model: "private"}]})).toThrow(/unexpected field/i);
  });

  it("rejects exact timestamps, unsupported providers, and malformed bands", () => {
    expect(() => parseSnapshot({...snapshot, generated_month: "2026-07-19T17:00:00Z"})).toThrow(/month/i);
    expect(() =>
      parseSnapshot({...snapshot, providers: [{...snapshot.providers[0], provider: "private-provider"}]}),
    ).toThrow(/provider/i);
    expect(() =>
      parseSnapshot({...snapshot, summary: {...snapshot.summary, attempts_band: "37"}}),
    ).toThrow(/band/i);
  });

  it("accepts an explicitly suppressed small-sample snapshot", () => {
    expect(
      parseSnapshot({
        ...snapshot,
        summary: {
          insufficient_data: true,
          attempts_band: "suppressed",
          capture_coverage_band: "suppressed",
          delegated_tokens_band: "suppressed",
        },
        providers: [],
        months: [],
      }),
    ).toBeTruthy();
  });
});
