#!/usr/bin/env bash
# Requests a site with the user agents of AI crawlers and prints the status codes.
# It imitates only the name, not the IP address of the crawlers.
#
# Usage: check-ai-crawlers.sh https://www.example.com [path ...]
# Exit code: 0 no named crawler blocked, 1 at least one blocked or challenged, 2 wrong usage or site unreachable.
set -u

if [ $# -lt 1 ]; then
  echo "Usage: $0 https://www.example.com [path ...]" >&2
  exit 2
fi
base="${1%/}"
shift
[ $# -eq 0 ] && set -- / /robots.txt

# name|purpose. Check the operators' docs: names change within months.
bots='GPTBot/1.4|training
ClaudeBot/1.0|training
CCBot/2.0|training
Bytespider|training
Amazonbot/0.1|mixed
meta-externalagent/1.1|mixed
OAI-SearchBot/1.4|search
Claude-SearchBot/1.0|search
PerplexityBot/1.0|search
ChatGPT-User/1.0|user
Claude-User/1.0|user
Perplexity-User/1.0|user
Googlebot/2.1|web search
bingbot/2.0|web search
Applebot/0.1|web search'

browser='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
body="$(mktemp)"
trap 'rm -f "$body"' EXIT

request() { # user agent, path
  curl -sL --max-redirs 5 -m 20 -o "$body" -w '%{http_code}' -A "$1" "$base$2"
}
row() { # label, purpose, user agent, paths...
  local label="$1" purpose="$2" agent="$3" code note=''
  shift 3
  printf '%-24s %-11s' "$label" "$purpose"
  for path in "$@"; do
    code="$(request "$agent" "$path")"
    printf ' %-5s' "$code"
    case "$code" in
      2??) grep -qiE 'cf-chl|challenge-platform/h/|just a moment\.\.\.' "$body" && { note="challenge page on $path"; failed=1; } ;;
      *) [ -z "$note" ] && note="$path: $(head -c 70 "$body" | tr -s '\n\t ' ' ')"; failed=1 ;;
    esac
  done
  printf ' %s\n' "$note"
}

failed=0
printf 'Paths: %s\n\n' "$*"
row 'Browser' 'baseline' "$browser" "$@"
if [ "$failed" -eq 1 ]; then
  echo
  echo 'The browser request failed too, so this is not only about crawlers: check the address, IP rules and rate limits.' >&2
  exit 2
fi
row 'UnknownBot/1.0' 'baseline' 'Mozilla/5.0 (compatible; UnknownBot/1.0)' "$@"

failed=0
while IFS='|' read -r name purpose; do
  row "$name" "$purpose" "Mozilla/5.0 (compatible; $name)" "$@"
done <<EOF
$bots
EOF

echo
echo 'Live robots.txt, lines about AI and managed content:'
curl -sL -m 20 "$base/robots.txt" | grep -iE 'content-signal|managed content|disallow: /[[:space:]]*$' | sort | uniq -c
exit "$failed"
