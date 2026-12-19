# Latest versions: where to look

The skills in this plugin contain `<ref>`, `<version>` and `<...-tag>` placeholders instead of version numbers. Resolve each one from its source when you write the file, not from memory or from another repository. If a lookup fails, say so; do not guess.

## Python

```bash
scripts/latest-python.sh          # X.Y for .python-version
scripts/latest-python.sh --full   # X.Y.Z
```

Source: <https://www.python.org/downloads/> (macOS: <https://www.python.org/downloads/macos/>). Only final releases count, no alphas, betas or release candidates.

## GitHub Actions

```bash
scripts/latest-action-ref.sh actions/checkout astral-sh/setup-uv
```

Write the printed ref as it is. The script returns the major version only if the action publishes one; `setup-uv`, for example, does not, and a shortened version would not resolve.

| Purpose | Source repository |
| --------- | ------------------- |
| Check out code | <https://github.com/actions/checkout> |
| Install uv, with cache | <https://github.com/astral-sh/setup-uv> |
| Cache models or test data | <https://github.com/actions/cache> |
| Store reports | <https://github.com/actions/upload-artifact> |
| Build and push images | <https://github.com/docker/setup-buildx-action>, <https://github.com/docker/login-action>, <https://github.com/docker/metadata-action>, <https://github.com/docker/build-push-action> |
| Scan images | <https://github.com/aquasecurity/trivy-action> |
| Coverage | <https://github.com/codecov/codecov-action> |

`actions/setup-python` is not needed: uv installs the interpreter named in `.python-version`.

## Tools and images

| Placeholder or tool | Source | Lookup |
| --------------------- | -------- | -------- |
| `<uv-version>` | <https://github.com/astral-sh/uv> | `gh api repos/astral-sh/uv/releases/latest --jq .tag_name` |
| Python image | <https://hub.docker.com/_/python>, source <https://github.com/docker-library/python> | `python:<X.Y>-slim`, with X.Y from `.python-version` |
| `<postgres-version>` | <https://hub.docker.com/_/postgres>, source <https://github.com/docker-library/postgres> | Match production; for a new project, the newest final major |
| `<cuda-runtime-tag>` | <https://hub.docker.com/r/nvidia/cuda/tags> | A `runtime` tag for the CUDA version the torch wheel is built for |
| `<cuda-tag>` (torch index, `cuNNN`) | <https://pytorch.org/get-started/locally/>, source <https://github.com/pytorch/pytorch> | The CUDA build offered for the current stable torch |
| ruff as pre-commit hook | <https://github.com/astral-sh/ruff-pre-commit> | `scripts/latest-action-ref.sh astral-sh/ruff-pre-commit` |
| nbstripout as pre-commit hook | <https://github.com/kynan/nbstripout> | `scripts/latest-action-ref.sh kynan/nbstripout` |

## Python packages

Do not look these up by hand. `uv add <package>` resolves the current release and writes the lower bound; `uv lock --upgrade` moves existing ones forward.
