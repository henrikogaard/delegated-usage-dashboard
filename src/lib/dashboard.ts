export type PublicProvider = "cursor" | "devin" | "opencode";
export type DataKind = "aggregate" | "synthetic";

export interface PublicAggregateRow {
  attempts_band: string;
  capture_coverage_band: string;
  delegated_tokens_band: string;
}

export interface ProviderAggregate extends PublicAggregateRow {
  provider: PublicProvider;
}

export interface MonthAggregate extends PublicAggregateRow {
  month: string;
}

export interface PublicDashboardSnapshot {
  schema_version: 2;
  privacy: "public";
  data_kind: DataKind;
  generated_month: string;
  summary: PublicAggregateRow & {insufficient_data: boolean};
  providers: ProviderAggregate[];
  months: MonthAggregate[];
}

const ROOT_FIELDS = new Set([
  "schema_version",
  "privacy",
  "data_kind",
  "generated_month",
  "summary",
  "providers",
  "months",
]);
const AGGREGATE_FIELDS = new Set([
  "attempts_band",
  "capture_coverage_band",
  "delegated_tokens_band",
]);
const ATTEMPT_BANDS = new Set(["suppressed", "0", "1-9", "10-24", "25-49", "50-99", "100-249", "250-499", "500+"]);
const COVERAGE_BANDS = new Set(["suppressed", "0%", "1-24%", "25-49%", "50-74%", "75-99%", "100%"]);
const TOKEN_BANDS = new Set(["suppressed", "0", "1-999", "1K-9K", "10K-99K", "100K-999K", "1M-9M", "10M-99M", "100M+"]);
const PROVIDERS = new Set<PublicProvider>(["cursor", "devin", "opencode"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactFields(value: Record<string, unknown>, fields: Set<string>): boolean {
  return Object.keys(value).length === fields.size && Object.keys(value).every((field) => fields.has(field));
}

function validateAggregate(value: unknown, extraField?: "provider" | "month"): asserts value is PublicAggregateRow {
  if (!isRecord(value)) throw new Error("Dashboard aggregate must be an object");
  const fields = new Set(AGGREGATE_FIELDS);
  if (extraField) fields.add(extraField);
  if (!hasExactFields(value, fields)) throw new Error("Dashboard aggregate contains an unexpected field");
  if (!ATTEMPT_BANDS.has(String(value.attempts_band))) throw new Error("Invalid attempts band");
  if (!COVERAGE_BANDS.has(String(value.capture_coverage_band))) throw new Error("Invalid coverage band");
  if (!TOKEN_BANDS.has(String(value.delegated_tokens_band))) throw new Error("Invalid token band");
}

export function parseSnapshot(value: unknown): PublicDashboardSnapshot {
  if (!isRecord(value) || value.schema_version !== 2) {
    throw new Error("Unsupported dashboard schema version");
  }
  if (!hasExactFields(value, ROOT_FIELDS)) throw new Error("Dashboard contains an unexpected field");
  if (value.privacy !== "public") throw new Error("Dashboard is not public-safe");
  if (value.data_kind !== "aggregate" && value.data_kind !== "synthetic") throw new Error("Invalid data kind");
  if (!/^\d{4}-\d{2}$/.test(String(value.generated_month))) throw new Error("Invalid generated month");
  if (!isRecord(value.summary) || typeof value.summary.insufficient_data !== "boolean") {
    throw new Error("Dashboard summary is invalid");
  }
  const summaryFields = new Set(AGGREGATE_FIELDS);
  summaryFields.add("insufficient_data");
  if (!hasExactFields(value.summary, summaryFields)) throw new Error("Dashboard summary contains an unexpected field");
  const {insufficient_data: _insufficientData, ...summaryAggregate} = value.summary;
  validateAggregate(summaryAggregate);
  if (!Array.isArray(value.providers) || !Array.isArray(value.months)) {
    throw new Error("Dashboard aggregates are missing");
  }
  for (const row of value.providers) {
    validateAggregate(row, "provider");
    if (!PROVIDERS.has((row as ProviderAggregate).provider)) throw new Error("Unsupported provider");
  }
  for (const row of value.months) {
    validateAggregate(row, "month");
    if (!/^\d{4}-\d{2}$/.test(String((row as MonthAggregate).month))) throw new Error("Invalid aggregate month");
  }
  return value as unknown as PublicDashboardSnapshot;
}
