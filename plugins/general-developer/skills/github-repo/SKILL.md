---
description: Sets up, audits, or syncs a GitHub repository — creates all community and project files plus a CI workflow from templates for a fresh repo, fills gaps in an existing one, or updates files when source code changes. Always resolves the latest versions of GitHub Actions, runtimes and tools. Use when creating a repository, auditing its community and configuration files, or syncing them after the code changed.
---

You manage GitHub repository files across three modes. Detect the mode first, then execute accordingly.

Files in this skill's folder:

| Path | Use |
| ------ | ----- |
| `templates/` | One file per target file. Copy it, then fill the placeholders |
| `scripts/latest-action-ref.sh` | Prints the current ref for any GitHub Action |
| [`references/latest-versions.md`](references/latest-versions.md) | Release sources per tech stack. Read before writing any version |
| [`references/dependabot.md`](references/dependabot.md) | One-PR rule and repository settings. Read when touching `dependabot.yml` |
| [`references/social-image.md`](references/social-image.md) | Layout and rendering. Read when touching `docs/social.*` |

## Step 1 — Detect mode and gather info

**Detect the mode** from context or ask the user:

| Mode | Trigger |
| ------ | --------- |
| **A — Fresh setup** | Empty or brand-new repository with no files yet |
| **B — Update existing repo** | Repo exists; community/config files may be missing or outdated |
| **C — Sync with source changes** | Source code changed; keep repo files consistent with the new state |

**Gather project info** (for Mode A; infer from existing files for B and C):

- Project name and one-sentence description
- Primary language / tech stack
- License (default: MIT)
- Author name / GitHub handle

**File placement**: GitHub recognises community files (`README`, `CONTRIBUTING`, `CODE_OF_CONDUCT`, `SECURITY`, `SUPPORT`, `CODEOWNERS`) in three locations — root, `.github/`, or `docs/`. Default to root unless the project already uses one of the other locations consistently.

**Always-latest rule**: the templates contain no version numbers, only placeholders. Resolve each one when you write the file, using the sources in `references/latest-versions.md`:

1. List the actions the workflows need for the detected stack
2. Run `scripts/latest-action-ref.sh <owner>/<repo> ...` once with all of them and write the printed refs
3. Take runtime versions from the repo's version file; create that file with the newest supported release if it is missing

This applies to every mode: Mode A resolves before creating, Mode B reports outdated versions as findings, Mode C re-resolves in each file it touches. For outdated project dependencies in Mode B or C, offer an upgrade, run the project's tests, and report major bumps instead of applying them silently. If a version cannot be looked up, say so; do not guess one.

---

## Step 2 — Execute by mode

### Mode A — Fresh setup

Create every file in the **Templates** table that applies. Copy each template to its target, then fill the placeholders with the values from Step 1. Continue with **Step 3 — Verify and summarize**.

---

### Mode B — Update existing repo

**Audit** the repository against the **Templates** table. For each file:

| State | Action |
| ------- | -------- |
| **Missing** | Create from template |
| **Present, outdated** | Show a diff of what would change, ask before overwriting; apply as a targeted edit that keeps the file's custom parts |
| **Present, customized** | Skip — do not overwrite custom content without explicit user approval |
| **Present, current** | Skip |

**Staleness checks to perform:**

- `CODE_OF_CONDUCT.md` — is it based on the current Contributor Covenant version?
- `.gitignore` — does it cover the current tech stack? Are OS/editor artifacts included?
- `.gitattributes` — is `* text=auto eol=lf` present? Are export-ignore entries set?
- `SECURITY.md` — does it reference GitHub Private Vulnerability Reporting?
- `CHANGELOG.md` — does it follow Keep a Changelog format?
- `.github/release.yml` — do the labels match what's actually used in the repo?
- `.github/copilot-instructions.md` — does the tech stack section reflect the current stack?
- `.github/ISSUE_TEMPLATE/*.md` — are templates using the legacy `.md` format? Offer to upgrade to `.yml`.
- `.github/dependabot.yml` — does the `package-ecosystem` list cover all ecosystems in the repo? Can it open more than one PR? There must be exactly one `multi-ecosystem-groups` entry with `open-pull-requests-limit: 1`, and **every** `updates` entry must carry `patterns: ["*"]` and `multi-ecosystem-group` pointing to it. Also check that Dependabot security updates are off and alerts are on (commands in `references/dependabot.md`). Anything else allows additional PRs and must be reported as a finding.
- `.github/workflows/*.yml` — does every `uses:` match the output of `scripts/latest-action-ref.sh`? Are the project's own dependencies current, or should an upgrade be offered?
- `docs/social.svg` / `docs/social.png` — do both exist, is the PNG 2560×1280 and under 1 MB, do title, description and URL match the repo, and is all content inside the safe area (see `references/social-image.md`)?

Read the existing files in one batch before judging them. After auditing, present one summary of what will be created or updated, confirm with the user once, then apply all approved changes without asking again per file. Proceed to **Step 3 — Verify and summarize**.

---

### Mode C — Sync with source changes

Inspect what changed in the source code, then update only the affected repo files. Do not touch files unrelated to the change.

**Change → affected files mapping:**

| Source change | Files to update |
| --------------- | ---------------- |
| New language or framework added | `.gitignore` (add patterns), `.gitattributes` (add file types + export-ignore), `.github/copilot-instructions.md` (update Tech Stack), `.github/dependabot.yml` (add ecosystem), `.github/workflows/ci.yml` (add setup action) |
| New significant dependency added | `.github/copilot-instructions.md` (update Key dependencies), `.github/dependabot.yml` (verify ecosystem covered) |
| New binary file types introduced | `.gitattributes` (add binary markers) |
| User-visible feature added or changed | `CHANGELOG.md` (add `Added` or `Changed` entry under `[Unreleased]`) |
| Bug fixed | `CHANGELOG.md` (add `Fixed` entry under `[Unreleased]`) |
| Breaking change introduced | `CHANGELOG.md` (add `Breaking Changes` entry), verify `SECURITY.md` SLAs still accurate if security-related |
| New contributor merged a PR | `CONTRIBUTORS.md` (add entry under Contributors) |
| Supported versions changed | `SECURITY.md` (update Supported Versions table) |
| Project renamed or re-described | `README.md`, `CITATION.cff`, `SUPPORT.md`, `copilot-instructions.md`, `docs/social.svg` (then re-render `docs/social.png`) |
| License changed | `LICENSE`, `NOTICE` (if switching to/from Apache 2.0), `README.md` badge/footer |
| GitHub Pages enabled | Add `.nojekyll` to root or publish directory |

Show the proposed changes for all affected files together, confirm once, then apply them as targeted edits. Anything outside the mapping that looks stale goes into the summary as a suggestion, not into the change. Proceed to **Step 3 — Verify and summarize**.

---

## Templates

Placeholders are written `<like this>`. Replace all of them and delete lines that do not apply. Dotfiles are stored without the leading dot: `templates/github/` becomes `.github/`.

| Target | Template | When and how |
| -------- | ---------- | -------------- |
| `.gitignore` | `gitignore` | Always. Keep the sections that fit and add the stack's patterns from <https://github.com/github/gitignore>. Keep `.vscode/extensions.json` tracked if present |
| `.gitattributes` | `gitattributes` | Always. Add the project's own binary types |
| `.nojekyll` | none, empty file | Only for GitHub Pages with files or folders starting with `_`. Root or publish directory |
| `README.md` | `README.md` | Always. Lead with the problem it solves; keep examples short and runnable |
| `LICENSE` | none, `gh api licenses/<spdx-id> --jq .body` | Always. Ask which one: `mit` (default, permissive), `apache-2.0` (patent grant, needs `NOTICE`), `gpl-3.0` (copyleft), `bsd-3-clause` (attribution). Fill in year and name |
| `NOTICE` | `NOTICE` | Apache license only. Add one line per bundled third-party work: `This product includes software developed by <third party> (<url>).` |
| `CODE_OF_CONDUCT.md` | `CODE_OF_CONDUCT.md` | Always. Short version that links to the full text |
| `CONTRIBUTING.md` | `CONTRIBUTING.md` | Always. Use the project's real commands |
| `SECURITY.md` | `SECURITY.md` | Always. Agree the response times with the user |
| `SUPPORT.md` | `SUPPORT.md` | Always. Remove channels that do not exist |
| `GOVERNANCE.md` | `GOVERNANCE.md` | Projects with several maintainers |
| `CHANGELOG.md` | `CHANGELOG.md` | Always. Categories: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security` |
| `CONTRIBUTORS.md` | `CONTRIBUTORS.md` | Always |
| `CITATION.cff` | `CITATION.cff` | Academic or citable projects; ask. Append `README-citation.md` to the README as well |
| `docs/social.svg`, `docs/social.png` | `social.svg` | Always. Follow `references/social-image.md` |
| `.github/workflows/ci.yml` | `github/workflows/ci.yml` | Always. Setup action by stack from `references/latest-versions.md`; remove steps the project has no command for |
| `.github/dependabot.yml` | `github/dependabot.yml` | Always. One entry per ecosystem; follow `references/dependabot.md` |
| `.github/CODEOWNERS` | `github/CODEOWNERS` | Always. Needs at least the `*` rule; the last matching rule wins |
| `.github/FUNDING.yml` | `github/FUNDING.yml` | Only if funding is wanted, only platforms in use |
| `.github/copilot-instructions.md` | `github/copilot-instructions.md` | Always. Under 500 words, only what the code does not show |
| `.github/release.yml` | `github/release.yml` | Always. Every label in it must exist in the repo |
| `.github/PULL_REQUEST_TEMPLATE.md` | `github/PULL_REQUEST_TEMPLATE.md` | Always |
| `.github/ISSUE_TEMPLATE/` | `github/ISSUE_TEMPLATE/` | Always. `config.yml`, `bug_report.yml`, `feature_request.yml` |
| `.github/DISCUSSION_TEMPLATE/` | `github/DISCUSSION_TEMPLATE/` | If Discussions are used. File names must match the category slugs |

---

## Step 3 — Verify and summarize

Run these checks in the target repo and fix what they report:

```bash
# Unfilled placeholders in the files you created or changed
grep -nE '<[A-Za-z][^>]*>' <files>

# Every action in use, to compare with the script's output
grep -rhoE 'uses: *[^ ]+' .github/workflows | sort -u
```

Then list every target from the **Templates** table as ✅ created, 🔄 updated, or ⏭ skipped with the reason, and give the resolved versions with their source.

**Suggest next steps based on mode:**

- **Mode A**: Configure branch protection on `main` (require PR reviews, status checks, signed commits), enable Dependabot alerts + secret scanning, keep Dependabot security updates off (they open PRs beyond the single grouped one), enable GitHub Discussions, add topics/tags, upload `docs/social.png` as the social preview image
- **Mode B**: Highlight any files skipped due to customization that may need manual review
- **Mode C**: Remind user to promote `[Unreleased]` entries to a versioned section before the next release

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Writing a version from memory or copying it from another repo | Outdated on the day it is written | Resolve it from the source at that moment |
| Shortening a version to `@v<major>` by hand | Not every action publishes a major tag, so the workflow cannot start | Write the ref the script prints |
| Runtime version typed into the workflow | Drifts away from what developers use locally | Point the setup action at the repo's version file |
| Rewriting a file from scratch instead of copying its template | Loses settings the template carries on purpose | Copy, then fill in and trim |
| Committing placeholders or sections that do not apply | Looks abandoned and misleads contributors | Run the placeholder check, delete what is unused |
