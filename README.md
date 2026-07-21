# Delegated Usage Dashboard

A public-safe static dashboard for demonstrating coarse delegated-agent usage
aggregates. The repository is intentionally publishable: its committed dataset
is synthetic, it makes no live telemetry requests, and it contains no hosting
project identifier or private deployment configuration.

## Privacy boundary

The public schema contains only:

- a calendar month, never an exact timestamp;
- strict provider names (`cursor`, `devin`, or `opencode`);
- coarse bands for attempt count, capture coverage, and token volume;
- provider and monthly aggregates with at least 10 attempts.

It never contains prompts, responses, repository or worktree paths, run or
session identifiers, attempt rows, exact model names or variants, task/result
labels, billing class, costs, exact token counts, hostnames, usernames, or
credentials. Samples below the privacy threshold are suppressed.

## Local checks

```bash
npm ci
gitleaks git . --staged --redact --no-banner
gitleaks git . --redact --no-banner
npm test
npm run typecheck
npm run build
```

## Data modes

`src/data/usage.json` is a synthetic fixture suitable for a public repository.
To preview your own thresholded aggregates, install the `delegated-subagents`
skill and run:

```bash
npm run refresh
```

The exporter defaults to `--privacy public`; the refresh script also passes it
explicitly. Detailed `--privacy private` exports are for local/private use only,
are incompatible with this public UI, and must never be committed here.

## Publishing

Publish from a fresh Git repository so private dashboard history and hosting
metadata are never imported. GitHub secret scanning, push protection, and a
pinned full-history Gitleaks CI check protect the public repository. Keep
deployment-specific files outside the repo or in ignored local configuration.

## Architecture

```mermaid
flowchart LR
  A[Local delegated run state] --> B[Public exporter]
  B --> C{At least 10 attempts?}
  C -- No --> D[Suppressed snapshot]
  C -- Yes --> E[Month and provider bands]
  D --> F[Static public dashboard]
  E --> F
```

## License

MIT.
