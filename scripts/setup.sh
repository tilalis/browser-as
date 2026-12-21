#!/usr/bin/env bash
# usage: setup.sh <name> <login-url>
# Creates the role's browser profile and opens the login page. Re-running resumes the same profile.
set -euo pipefail
SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PROFILES="${BROWSER_AS_DATA:-$SKILL_DIR}/profiles" # see scripts/browser-as
NAME=${1:-}
LOGIN_URL=${2:-}

if [[ ! $NAME =~ ^[a-z0-9][a-z0-9-]*$ || $NAME =~ ^(mouse|scroll|explain|record)$ || ! $LOGIN_URL =~ ^https?:// ]]; then
  echo "usage: setup.sh <name: a-z 0-9 -, not 'mouse', 'scroll', 'explain' or 'record'> <login-url: http(s)://...>" >&2
  exit 1
fi

DIR="$PROFILES/$NAME"
if [[ ! -f "$DIR/cdp-port" ]]; then
  if [[ -e $DIR ]]; then
    echo "$DIR exists but is not a role profile; pick another name" >&2
    exit 1
  fi
  PORT=$(( $(cat "$PROFILES"/*/cdp-port 2>/dev/null | sort -n | tail -1 || true) + 0 ))
  (( PORT >= 9222 )) || PORT=9221
  PORT=$((PORT + 1))
  # Skip ports that something already listens on. bash's /dev/tcp, because Linux may have no lsof.
  while (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; do PORT=$((PORT + 1)); done

  mkdir -p "$DIR/Default"
  # Must exist before the first launch: the browser overwrites Preferences while it runs.
  echo '{"credentials_enable_service":true,"credentials_enable_autosignin":true}' > "$DIR/Default/Preferences"
  echo "$PORT" > "$DIR/cdp-port"
fi

PORT=$(<"$DIR/cdp-port")
bash "$SKILL_DIR/scripts/browser-as" "$NAME"
curl -sf -X PUT "http://127.0.0.1:$PORT/json/new?$(jq -rn --arg u "$LOGIN_URL" '$u|@uri')" >/dev/null
# Drop the empty tab the browser started with.
curl -s "http://127.0.0.1:$PORT/json" | jq -r '.[] | select(.type == "page" and (.url | startswith("chrome://new"))) | .id' |
  while read -r id; do curl -s "http://127.0.0.1:$PORT/json/close/$id" >/dev/null; done
echo "login page open. After the user has logged in, run:"
echo "claude mcp add --scope user browser-$NAME -- npx @playwright/mcp@latest --cdp-endpoint http://127.0.0.1:$PORT"
echo "then save what the role is for, in one line, to: $DIR/role"
