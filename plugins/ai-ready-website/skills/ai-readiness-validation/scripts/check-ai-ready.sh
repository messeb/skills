#!/usr/bin/env bash
# Smoke test of a website's agent access, with the requests an agent makes.
#
#   bash check-ai-ready.sh <base-url> <query-with-hits> <content-page-path>
#   bash check-ai-ready.sh https://www.example.com limescale /guides/descale-kettle
#
# Paths follow the conventions of the ai-ready-website plugin; override with environment
# variables: SEARCH_PATH, MCP_PATH, TOOL_NAME. Needs curl and jq. Exit 1 on any failure.
set -u

BASE="${1:?base URL, e.g. https://www.example.com}"
BASE="${BASE%/}"
QUERY="${2:?a search query that has hits}"
PAGE="${3:?path of one content page, e.g. /guides/descale-kettle}"
SEARCH_PATH="${SEARCH_PATH:-/api/search}"
MCP_PATH="${MCP_PATH:-/api/mcp}"
TOOL_NAME="${TOOL_NAME:-search_articles}"

command -v curl >/dev/null || { echo "curl is required"; exit 2; }
command -v jq >/dev/null || { echo "jq is required"; exit 2; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
FAILED=0
pass() { printf '  ok    %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAILED=1; }

# fetch <name> <url> [curl args...]: body to $TMP/<name>, headers to $TMP/<name>.h, prints status
fetch() {
  local name="$1" url="$2"
  shift 2
  curl -sS -o "$TMP/$name" -D "$TMP/$name.h" -w '%{http_code}' "$@" "$url" 2>/dev/null || echo 000
}
header() { grep -i "^$2:" "$TMP/$1.h" | tail -n 1 | cut -d: -f2- | tr -d '\r' | sed 's/^ *//'; }

echo "llms.txt"
status=$(fetch llms "$BASE/llms.txt")
[ "$status" = 200 ] && pass "200" || fail "status $status"
header llms content-type | grep -qi 'charset=utf-8' && pass "charset=utf-8" || fail "Content-Type without charset=utf-8: $(header llms content-type)"
agents=$(grep -n -i -m1 -E '^## .*(agent|ki-agent)' "$TMP/llms" | cut -d: -f1)
second=$(grep -n '^## ' "$TMP/llms" | head -n 1 | cut -d: -f1)
[ -n "$agents" ] && [ "$agents" = "$second" ] && pass "agent section is the first section" || fail "agent section missing or not first"
grep -q "$SEARCH_PATH" "$TMP/llms" && pass "mentions $SEARCH_PATH" || fail "does not mention $SEARCH_PATH"

echo "robots.txt"
status=$(fetch robots "$BASE/robots.txt")
[ "$status" = 200 ] && pass "200" || fail "status $status"
grep -qi '^Agentmap:' "$TMP/robots" && pass "Agentmap line" || fail "no Agentmap: line"
grep -qiE '^Disallow:[[:space:]]*/api/?[[:space:]]*$' "$TMP/robots" && fail "Disallow: /api/ hides the endpoints from agents" || pass "/api/ not blocked"

echo "Markdown twin"
status=$(fetch md "$BASE${PAGE%/}.md")
[ "$status" = 200 ] && pass "200" || fail "status $status for ${PAGE%/}.md"
header md content-type | grep -qi 'text/markdown.*charset=utf-8' && pass "text/markdown; charset=utf-8" || fail "Content-Type: $(header md content-type)"
grep -q '<script' "$TMP/md" && fail "contains <script" || pass "no HTML scripts"

echo "HTTP search"
status=$(fetch search "$BASE$SEARCH_PATH" -G --data-urlencode "q=$QUERY")
[ "$status" = 200 ] && pass "200" || fail "status $status"
header search access-control-allow-origin | grep -q '\*' && pass "CORS open" || fail "no Access-Control-Allow-Origin: *"
jq -e '.hits | length > 0' "$TMP/search" >/dev/null 2>&1 && pass "hits for '$QUERY'" || fail "no hits for '$QUERY'"
jq -e '.hits[0] | .url and .markdownUrl and (.score | type == "number")' "$TMP/search" >/dev/null 2>&1 && pass "hit has url, markdownUrl, score" || fail "hit lacks url, markdownUrl or score"
status=$(fetch search400 "$BASE$SEARCH_PATH?q=x")
[ "$status" = 400 ] && jq -e '.error | type == "string"' "$TMP/search400" >/dev/null 2>&1 && pass "400 with error for a 1-character query" || fail "short query: status $status, expected 400 with {error}"

echo "MCP endpoint"
mcp() { fetch "$1" "$BASE$MCP_PATH" -X POST -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d "$2"; }
status=$(mcp init '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"check","version":"1"}}}')
[ "$status" = 200 ] && jq -e '.result.protocolVersion' "$TMP/init" >/dev/null 2>&1 && pass "initialize" || fail "initialize: status $status"
status=$(mcp list '{"jsonrpc":"2.0","id":2,"method":"tools/list"}')
jq -e --arg t "$TOOL_NAME" '.result.tools | map(.name) | index($t)' "$TMP/list" >/dev/null 2>&1 && pass "tools/list contains $TOOL_NAME" || fail "tools/list: status $status, $TOOL_NAME missing"
status=$(mcp call "{\"jsonrpc\":\"2.0\",\"id\":3,\"method\":\"tools/call\",\"params\":{\"name\":\"$TOOL_NAME\",\"arguments\":{\"query\":\"$QUERY\"}}}")
jq -e '.result.isError != true and (.result.content | length > 0)' "$TMP/call" >/dev/null 2>&1 && pass "tools/call $TOOL_NAME" || fail "tools/call: status $status"
status=$(mcp note '{"jsonrpc":"2.0","method":"notifications/initialized"}')
[ "$status" = 202 ] && pass "notification gets 202" || fail "notification: status $status, expected 202"
status=$(fetch mcpget "$BASE$MCP_PATH")
[ "$status" = 405 ] && pass "GET gets 405" || fail "GET: status $status, expected 405"

echo "Discovery files"
for path in /.well-known/mcp.json /.well-known/ard.json /openapi.json /webmcp.json /.well-known/api-catalog; do
  name="d$(printf %s "$path" | tr -c 'a-z0-9' '_')"
  status=$(fetch "$name" "$BASE$path")
  if [ "$status" = 200 ] && jq -e . "$TMP/$name" >/dev/null 2>&1; then
    pass "$path parses"
  else
    fail "$path: status $status or invalid JSON"
  fi
done
type=$(header d__well_known_api_catalog content-type)
echo "$type" | grep -qi 'application/linkset+json' && pass "api-catalog is application/linkset+json" || fail "api-catalog Content-Type: $type"

echo
if [ "$FAILED" = 0 ]; then echo "All checks passed."; else echo "Some checks failed."; fi
exit "$FAILED"
