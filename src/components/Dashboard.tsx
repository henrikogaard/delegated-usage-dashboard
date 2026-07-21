import type {PublicAggregateRow, PublicDashboardSnapshot} from "@/lib/dashboard";

function KpiCard({label, value, hint, testId}: {label: string; value: string; hint: string; testId: string}) {
  return (
    <article className="kpi-card">
      <p>{label}</p>
      <strong data-testid={testId}>{value}</strong>
      <span>{hint}</span>
    </article>
  );
}

function AggregateCells({row}: {row: PublicAggregateRow}) {
  return (
    <>
      <td>{row.attempts_band}</td>
      <td>{row.capture_coverage_band}</td>
      <td>{row.delegated_tokens_band}</td>
    </>
  );
}

export function Dashboard({snapshot}: {snapshot: PublicDashboardSnapshot}) {
  const label = snapshot.data_kind === "synthetic" ? "Synthetic demo data" : "Thresholded public aggregates";

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <div>
          <h1>Delegation Overview</h1>
          <p>Privacy-safe aggregate view of delegated agent activity</p>
        </div>
        <div className="snapshot-meta">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>{label}</strong>
            <span>Reporting month {snapshot.generated_month}</span>
          </div>
        </div>
      </header>

      <aside className="privacy-note">
        This public view contains coarse bands only. It excludes prompts, repositories, paths, attempts, exact models,
        task and result labels, billing, cost, exact token counts, and exact timestamps.
      </aside>

      <section className="kpi-grid" aria-label="Aggregate metrics">
        <KpiCard label="Attempts" value={snapshot.summary.attempts_band} hint="coarse count band" testId="attempts-band" />
        <KpiCard label="Capture coverage" value={snapshot.summary.capture_coverage_band} hint="coarse percentage band" testId="coverage-band" />
        <KpiCard label="Delegated tokens" value={snapshot.summary.delegated_tokens_band} hint="coarse volume band" testId="tokens-band" />
      </section>

      {snapshot.summary.insufficient_data ? (
        <section className="panel empty-panel">
          <h2>Insufficient data</h2>
          <p>Aggregates remain hidden until the minimum privacy threshold is met.</p>
        </section>
      ) : (
        <section className="analysis-grid">
          <section className="panel">
            <header className="panel-header"><h2>Provider aggregates</h2><span>minimum 10 attempts</span></header>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Provider</th><th>Attempts</th><th>Coverage</th><th>Tokens</th></tr></thead>
                <tbody>
                  {snapshot.providers.map((row) => <tr key={row.provider}><td><strong>{row.provider}</strong></td><AggregateCells row={row} /></tr>)}
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel">
            <header className="panel-header"><h2>Monthly aggregates</h2><span>calendar-month buckets</span></header>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Month</th><th>Attempts</th><th>Coverage</th><th>Tokens</th></tr></thead>
                <tbody>
                  {snapshot.months.map((row) => <tr key={row.month}><td><strong>{row.month}</strong></td><AggregateCells row={row} /></tr>)}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      )}

      <footer><span>Public aggregate schema v2</span><span>No live telemetry or external requests</span></footer>
    </main>
  );
}
