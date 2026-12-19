#!/usr/bin/env bash
# Print the ref to use for the latest stable version of GitHub Actions.
#
#   latest-action-ref.sh actions/checkout astral-sh/setup-uv
#
# Output per action: <owner>/<repo>@<ref>  # latest: <full version>
# <ref> is the floating major (tag or branch) if it exists, else the full tag:
# some actions publish no floating major, so a guessed "@vN" would not resolve.
# Needs only git and network access; no GitHub login.
set -euo pipefail

if [ "$#" -eq 0 ]; then
  echo "usage: $(basename "$0") <owner>/<repo> [...]" >&2
  exit 2
fi

status=0
for repo in "$@"; do
  if ! refs=$(GIT_TERMINAL_PROMPT=0 git ls-remote --tags --heads --refs "https://github.com/$repo" 2>/dev/null); then
    echo "error: $repo: repository not reachable" >&2
    status=1
    continue
  fi

  # Highest stable x.y.z tag; pre-releases and other tag schemes do not match.
  latest=$(printf '%s\n' "$refs" |
    sed -nE 's#^.*refs/tags/(v?)([0-9]+\.[0-9]+\.[0-9]+)$#\2 \1\2#p' |
    sort -t. -k1,1n -k2,2n -k3,3n | tail -n 1 | cut -d' ' -f2)
  if [ -z "$latest" ]; then
    echo "error: $repo: no stable x.y.z tag, check https://github.com/$repo/releases" >&2
    status=1
    continue
  fi

  major=${latest%%.*}
  major=${major#v}
  ref=$latest
  for candidate in "v$major" "$major"; do
    if printf '%s\n' "$refs" | grep -qE "refs/(tags|heads)/$candidate\$"; then
      ref=$candidate
      break
    fi
  done
  echo "$repo@$ref  # latest: $latest"
done
exit "$status"
