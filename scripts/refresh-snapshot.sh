#!/usr/bin/env bash
set -euo pipefail

skill_dir="${DELEGATED_SUBAGENTS_SKILL_DIR:-$HOME/.codex/skills/delegated-subagents}"
repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

"$skill_dir/scripts/dashboard-export.sh" \
  --privacy public \
  --output "$repo_dir/src/data/usage.json"

echo "Refreshed thresholded public dashboard snapshot at src/data/usage.json"
