# Dependabot: at most one open PR

Dependabot must have **at most one open PR at any time**, covering every ecosystem and every update type (major, minor, patch). Two mechanisms can open PRs, and both must be handled:

1. **Version updates**: one `multi-ecosystem-groups` entry that every `updates` entry joins with `patterns: ["*"]`, capped with `open-pull-requests-limit: 1`
2. **Security updates**: switched off in the repository settings. They ignore `multi-ecosystem-groups` and `open-pull-requests-limit`, so each one would be an extra PR. Dependabot **alerts** stay on.

Template: [`templates/github/dependabot.yml`](../templates/github/dependabot.yml).

Add one `updates` entry per package ecosystem present in the repo, and always include `github-actions`. For several manifests of one ecosystem, use `directories: [...]` in a single entry. Request reviewers through `CODEOWNERS`; Dependabot no longer supports a `reviewers` key.

**Repository settings.** The YAML file cannot turn security updates off, so apply this as well. In an existing repo it disables a security feature: tell the user and get their confirmation first.

```bash
gh api -X PUT repos/<owner>/<repo>/vulnerability-alerts         # alerts on
gh api -X DELETE repos/<owner>/<repo>/automated-security-fixes  # security PRs off
gh api repos/<owner>/<repo>/automated-security-fixes --jq .enabled  # expect: false
```

The trade-off to state to the user: a vulnerable dependency raises an alert but no PR of its own. The fix arrives with the next weekly PR if it is a direct dependency; for urgent or transitive ones, act on the alert by hand. If the user prefers to keep security updates on, the one-PR maximum no longer holds; say so.

**When switching an existing repo to this setup**, list the open Dependabot PRs (`gh pr list --author "app/dependabot"`) and offer to close them. PRs opened under the old configuration are not reliably closed or merged into the new group.

**Anti-patterns that bring back more than one PR:**

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| `updates` entry without `multi-ecosystem-group` | That ecosystem opens its own PRs, one per dependency by default | Every entry joins `all-dependencies` |
| Per-entry `groups` (`minor-and-patch`, `major`, ...) instead of the shared group | Groups are scoped to one entry, so each group in each ecosystem is another PR | One top-level `multi-ecosystem-groups` entry |
| More than one entry under `multi-ecosystem-groups` | One PR per group | Exactly one group |
| Name patterns (`eslint*`) or `exclude-patterns` | Unmatched dependencies are not part of the combined PR | `patterns: ["*"]`; use `ignore` to skip an update entirely |
| `update-types` on the group to hold back majors | Majors fall outside the group and may get no PR at all | Leave it out; `ignore` a specific major that blocks the PR |
| Relying on `open-pull-requests-limit: 1` per entry without a group | The limit counts per entry, so N ecosystems still give N PRs, each with one dependency | Shared group plus the limit on the group |
| Leaving Dependabot security updates on | Separate mechanism with its own limit of 10 PRs | Alerts on, security updates off |
