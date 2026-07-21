# Security Policy

Report vulnerabilities through GitHub private vulnerability reporting. Do not
open a public issue containing credentials, private telemetry, paths, prompts,
session identifiers, or raw delegated-run records.

This repository accepts only the public aggregate schema documented in the
README. Real detailed exports, `.openai/` hosting metadata, environment files,
and deployment credentials must remain untracked and private.

GitHub secret scanning and push protection are enabled. CI runs pinned Gitleaks
against full history without publishing comments, summaries, or scan artifacts.
If a credential is ever committed, revoke or rotate it before removing it from
history.
