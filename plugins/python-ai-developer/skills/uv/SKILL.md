---
description: uv as the single Python package and project manager — project init and layout, dependency groups and optional extras, the lockfile and `uv sync --frozen`, a `.python-version` file with the latest final Python release, workspaces for monorepos, `uv run` and `uvx`, PyTorch and CUDA index configuration, Docker and CI usage, and migration from pip/Poetry/Conda. Every Python project uses uv; versions are looked up at the source, never hardcoded. Use when creating a Python project, adding dependencies, pinning Python or setting up CI.
---

# uv

Goal of this skill: run the whole Python lifecycle through one fast, reproducible tool — interpreter, virtualenv, dependencies, lockfile, scripts, and tools — so that "works on my machine" and "works in the container" are the same environment.

Use this skill when starting a Python AI project, when adding or upgrading dependencies, when builds are non-reproducible, or when migrating from pip, Poetry, Pipenv, or Conda.

---

## 1. Why uv for AI projects specifically

| Problem | What uv does |
| --------- | -------------- |
| Resolving `torch`, `transformers`, CUDA wheels takes minutes | Resolution and install are typically 10–100× faster than pip |
| The dev box and the image run different Python versions | `uv python install` manages interpreters; `.python-version` pins one |
| `pip freeze` output differs per platform | `uv.lock` is cross-platform and resolves for all declared targets |
| CPU wheels locally, CUDA wheels in prod | Per-index and per-platform source pinning in `pyproject.toml` |
| Notebook, API, and training share dependencies badly | Dependency groups and workspaces |
| Container builds re-resolve every time | `--frozen` plus a cache mount gives deterministic, cached installs |

One tool replaces pip, pip-tools, pipx, virtualenv, pyenv, Pipenv, Poetry, and Conda.

---

## 2. Project setup

Every Python project uses uv: services, libraries, notebooks and one-off scripts alike. There is no pip, Poetry, Pipenv, Conda or pyenv variant of these instructions.

```bash
PY=$(scripts/latest-python.sh)      # from this skill's folder; latest final release, X.Y
uv init --package --python "$PY" my-ai-service   # src layout, .python-version, requires-python
cd my-ai-service
uv python pin "$PY"                 # make sure .python-version says exactly X.Y
uv add fastapi 'uvicorn[standard]' pydantic-settings httpx
uv add --group dev pytest pytest-asyncio pytest-cov ruff mypy
uv add --group notebook jupyterlab ipykernel
uv sync                             # create .venv and install everything
```

`uv add` edits `pyproject.toml`, re-locks, and installs in one step — do not hand-edit dependency lists and then forget to re-lock.

### Python version: the `.python-version` file

Every project commits a `.python-version` file at its root. It is the single source for the interpreter: uv, CI, the Docker build and the IDE all follow it.

| Rule | Reason |
| ------ | -------- |
| Take the version from `scripts/latest-python.sh` | It reads python.org, the source of <https://www.python.org/downloads/>, and returns only final releases |
| Write `X.Y`, not `X.Y.Z` | Security patches arrive without a commit |
| Never pin an alpha, beta or release candidate | Packages publish wheels for final releases |
| Keep `requires-python` on the same line: `>=X.Y,<X.(Y+1)`. `uv init` writes only the lower bound, so add the upper one | One interpreter to resolve for and test against |

If uv does not know the version yet, update uv first (`uv self update`, or `brew upgrade uv`). If a dependency has no wheel for the newest Python yet, `uv sync` fails or starts compiling: name the package, propose the previous release line, and let the user decide. Do not downgrade silently.

In an existing project, compare `.python-version` with the script's output and offer the upgrade as its own change: pin, adjust `requires-python`, `uv lock --upgrade`, run the tests.

### pyproject.toml

```toml
[project]
name = "my-ai-service"
version = "0.1.0"
requires-python = ">=X.Y,<X.(Y+1)"    # X.Y from .python-version; uv init leaves the upper end open
dependencies = [
    "fastapi>=<version>",             # all entries written by `uv add`
    "uvicorn[standard]>=<version>",
    "pydantic-settings>=<version>",
    "httpx>=<version>",
]

[project.optional-dependencies]
# Extras are for *consumers* of your package: `uv add 'my-ai-service[ocr]'`
ocr = ["pytesseract>=<version>", "pdf2image>=<version>"]
ml = ["scikit-learn>=<version>", "pandas>=<version>"]

[dependency-groups]
# Groups are for *developers*; they never ship in the wheel.
dev = ["pytest>=<version>", "ruff>=<version>", "mypy>=<version>"]
notebook = ["jupyterlab>=<version>", "ipykernel>=<version>"]

[tool.uv]
default-groups = ["dev"]

# [build-system]: keep what `uv init --package` generated
```

The file shows the shape only. Add each dependency with `uv add <package>` (`--group dev`, `--optional ocr`), so uv resolves and records the current version; never type a lower bound from memory. Sources for everything else that carries a version, such as GitHub Actions, images and CUDA builds, are in [`references/latest-versions.md`](references/latest-versions.md).

**Extras vs groups** is the distinction people get wrong: an *extra* is an installable feature of your published package; a *dependency group* is tooling that only ever exists in a developer's or CI's environment. Test runners, linters, and Jupyter belong in groups.

Pin `requires-python` to a narrow range. An open range across several release lines forces the resolver to find dependency versions compatible with all of them, which silently holds packages back.

---

## 3. Everyday commands

| Task | Command |
| ------ | --------- |
| Install exactly what the lockfile says | `uv sync --frozen` |
| Install including a group | `uv sync --group notebook` |
| Install only production deps | `uv sync --no-dev --frozen` |
| Add a dependency | `uv add transformers` |
| Add a dev dependency | `uv add --group dev ruff` |
| Remove | `uv remove transformers` |
| Upgrade one package | `uv lock --upgrade-package transformers` |
| Upgrade everything | `uv lock --upgrade` |
| Run a command in the env | `uv run pytest` |
| Run the API | `uv run uvicorn app.main:app --reload` |
| Run a tool without installing it | `uvx ruff check .` |
| Install a global tool | `uv tool install ruff` |
| Show the dependency tree | `uv tree` |
| Export a requirements file (for tools that need one) | `uv export --frozen --no-dev -o requirements.txt` |

**`uv run` is the entry point.** It ensures the environment matches the lockfile before executing, which removes the entire class of "forgot to activate the venv" and "forgot to reinstall after pulling" bugs. Never `pip install` into a uv-managed `.venv`.

---

## 4. The lockfile

`uv.lock` is committed. It is cross-platform: one lockfile resolves for every platform in `environments`, so Linux CI and a macOS laptop install the same versions.

| Rule | Why |
| ------ | ----- |
| Commit `uv.lock`; never commit `.venv/` | Reproducibility without binaries in git |
| CI and Docker use `--frozen` | Fails loudly if the lock is stale instead of silently re-resolving |
| Re-lock deliberately, in its own commit | A dependency bump is a reviewable change, not a side effect |
| Restrict resolution targets if you only ship Linux | Smaller, faster locks |

```toml
[tool.uv]
environments = [
    "sys_platform == 'linux' and platform_machine == 'x86_64'",
    "sys_platform == 'darwin' and platform_machine == 'arm64'",
]
```

`uv lock --check` in CI fails the build when `pyproject.toml` and `uv.lock` have drifted apart — add it as a gate.

---

## 5. PyTorch, CUDA, and other special indexes

The default PyPI `torch` wheel is not the wheel you want in a GPU image, and the CUDA wheel is not what you want on a laptop. Declare indexes explicitly rather than relying on install-time flags.

```toml
[[tool.uv.index]]
name = "pytorch-cpu"
url = "https://download.pytorch.org/whl/cpu"
explicit = true                 # only used by packages that name it

[[tool.uv.index]]
name = "pytorch-cuda"
url = "https://download.pytorch.org/whl/<cuda-tag>"   # see references/latest-versions.md
explicit = true

[tool.uv.sources]
torch = [
    { index = "pytorch-cpu",  marker = "sys_platform == 'darwin'" },
    { index = "pytorch-cuda", marker = "sys_platform == 'linux'" },
]
```

`explicit = true` matters: without it, uv may pull *any* package from that index. For a private company index, use `[[tool.uv.index]]` with credentials from the environment (`UV_INDEX_<NAME>_USERNAME` / `_PASSWORD`), never inline in `pyproject.toml`.

---

## 6. Workspaces (monorepo)

```toml
# root pyproject.toml
[tool.uv.workspace]
members = ["packages/*", "services/*"]
```

```toml
# services/api/pyproject.toml
[project]
dependencies = ["shared-domain"]

[tool.uv.sources]
shared-domain = { workspace = true }
```

One lockfile at the root, one shared `.venv`, and local packages resolved from the workspace instead of the index. Use `uv run --package api ...` to run a command for one member. Workspaces are right when members share a release cycle; separate repos are better when they do not.

---

## 7. Docker and CI

**Docker**: take uv from its official image, the interpreter from `.python-version`, and install dependencies before the project so that the expensive layer stays cached when only your source changes. The full multi-stage Dockerfile is in `containerization`.

**GitHub Actions**: copy [`templates/ci.yml`](templates/ci.yml) to `.github/workflows/ci.yml`, then fill in the refs:

```bash
scripts/latest-action-ref.sh actions/checkout astral-sh/setup-uv
```

The workflow names no Python version and does not use `actions/setup-python`: uv reads `.python-version` and installs that interpreter. Sources for further actions: [`references/latest-versions.md`](references/latest-versions.md).

---

## 8. Migration

| From | Path |
| ------ | ------ |
| `requirements.txt` | `uv init`, then `uv add -r requirements.txt`, then delete it (or keep it generated via `uv export`) |
| Poetry | `uvx migrate-to-uv` converts `[tool.poetry]` to PEP 621 `[project]`; verify `requires-python`, groups, and sources afterwards |
| Pipenv | `uv add -r <(pipenv requirements)` |
| Conda | `uv init`, then `uv add` the Python packages from `environment.yml`; install its system libraries (CUDA, GDAL, ...) in the Dockerfile or with the OS package manager |
| pyenv, `setup.py` | `uv python pin` replaces the pyenv version; move metadata and dependencies to `[project]` |
| pip-tools | `.in` files become `[project.dependencies]`; `.txt` becomes `uv.lock` |

After any migration: set `.python-version` as described in §2, delete the old lockfile and tool configuration, run `uv sync --frozen` in a clean container, and run the test suite. A migration that has not been verified in a clean environment is not finished.

---

## 9. Anti-patterns

| Anti-pattern | Consequence |
| -------------- | ------------- |
| `pip install` into a uv-managed `.venv` | The lockfile no longer describes the environment |
| `.venv/` committed | Huge repo, broken on other platforms |
| `uv.lock` not committed | No reproducibility; the point of the tool is lost |
| `uv sync` without `--frozen` in CI or Docker | Silent re-resolution; the image differs from the lock |
| Wide `requires-python` across several release lines | Resolver holds every dependency back to the oldest compatible version |
| Dev tooling in `[project.dependencies]` | pytest and ruff ship to production |
| Extras used for developer tooling | Consumers get your linter |
| Index without `explicit = true` | Unrelated packages silently resolve from a CUDA index |
| Credentials inline in `pyproject.toml` | Secrets in git |
| Re-locking as a side effect of an unrelated commit | Unreviewed dependency changes |
| A second package manager next to uv (pip, Poetry, Conda) | Two resolvers, one site-packages, unexplainable breakage |
| No `.python-version`, or a Python version typed into CI or the Dockerfile | Laptop, CI and image run different interpreters |
| Pre-release Python in `.python-version` | Missing wheels, behaviour that still changes |
| Action version shortened to a major by hand, or copied from memory | The tag may not exist, and the workflow cannot start |

---

## 10. Checklist

- [ ] `pyproject.toml` uses PEP 621 `[project]`, with a narrow `requires-python`
- [ ] uv is the only package manager; no `requirements.txt`, `poetry.lock`, `Pipfile` or `environment.yml` maintained by hand
- [ ] `.python-version` committed with the latest final release line from `scripts/latest-python.sh`
- [ ] `requires-python`, CI and the Docker base image follow `.python-version`
- [ ] Every action ref comes from `scripts/latest-action-ref.sh`
- [ ] `uv.lock` committed; `.venv/` git-ignored
- [ ] Runtime dependencies, consumer extras, and dev groups separated correctly
- [ ] Special indexes declared with `explicit = true`; credentials from the environment
- [ ] Every command run through `uv run`; no manual venv activation in docs or CI
- [ ] CI runs `uv sync --frozen` and `uv lock --check`
- [ ] Dockerfile installs dependencies and project in separate cached layers
- [ ] Dependency upgrades land in their own reviewed commits
- [ ] A clean-container `uv sync --frozen` plus test run verified after migration
