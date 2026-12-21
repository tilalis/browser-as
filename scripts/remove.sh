#!/usr/bin/env bash
# usage: remove.sh <name>
# Permanently deletes the role's browser profile, including its saved login. Refuses while its browser is open.
set -euo pipefail
SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
NAME=${1:-}
DIR="${BROWSER_AS_DATA:-$SKILL_DIR}/profiles/$NAME" # see scripts/browser-as

if [[ ! $NAME =~ ^[a-z0-9][a-z0-9-]*$ || ! -f "$DIR/cdp-port" ]]; then
  echo "unknown profile: $NAME" >&2
  exit 1
fi

if ps axww -o command= | grep -F -- "--user-data-dir=$DIR " | grep -vqF "grep"; then
  echo "$NAME browser is open. Quit it first; nothing was deleted." >&2
  exit 1
fi

rm -rf "$DIR"
echo "deleted profile $NAME. Now run:"
echo "claude mcp remove browser-$NAME -s user"
