#!/usr/bin/env bash
# Print the latest final Python release line (X.Y) for .python-version.
#
#   latest-python.sh          -> X.Y    (patch releases keep flowing in)
#   latest-python.sh --full   -> X.Y.Z
#
# Source: python.org release API, the data behind
# https://www.python.org/downloads/ and https://www.python.org/downloads/macos/.
# Alphas, betas and release candidates are excluded. Needs curl and jq.
set -euo pipefail

api='https://www.python.org/api/v2/downloads/release/?is_published=true&pre_release=false&version=3'

full=$(curl -fsSL --retry 2 "$api" | jq -r '
  [.[] | select(.is_published and (.pre_release | not))
       | .name | capture("^Python (?<v>3\\.[0-9]+\\.[0-9]+)$").v]
  | sort_by(split(".") | map(tonumber)) | last // empty')

if [ -z "$full" ]; then
  echo "error: no final release found, check https://www.python.org/downloads/" >&2
  exit 1
fi

if [ "${1:-}" = "--full" ]; then echo "$full"; else echo "${full%.*}"; fi
