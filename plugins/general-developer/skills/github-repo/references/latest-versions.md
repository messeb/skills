# Latest versions: where to look

Templates contain `<ref>` and `<...-version>` placeholders and no version numbers. Resolve every one at the moment of writing, from the sources below. Do not fill them from memory or from another repository's files.

## GitHub Actions

Run the script from this skill's folder with every action the workflow needs. It prints the ref to write after `uses:`.

```bash
scripts/latest-action-ref.sh actions/checkout <owner>/<repo>
```

It returns the floating major if the action publishes one, otherwise the full version. Never shorten a full version to its major by hand: some actions have no major tag, and the workflow would fail to start. If the script cannot be run, open the repository's `/releases` page and confirm the tag exists.

### Every project

| Purpose | Repository |
| --------- | ------------ |
| Check out code | <https://github.com/actions/checkout> |
| Cache files | <https://github.com/actions/cache> |
| Store build output | <https://github.com/actions/upload-artifact> |
| Fetch build output | <https://github.com/actions/download-artifact> |
| Review dependency changes in PRs | <https://github.com/actions/dependency-review-action> |
| Code scanning (`/init`, `/analyze`) | <https://github.com/github/codeql-action> |

### By tech stack

Read the runtime version from a file in the repo, so that the workflow holds no version of its own. Drop the `with:` block where the action finds the file by itself.

| Stack | Detected by | Setup action | Version input |
| ------- | ------------- | -------------- | --------------- |
| Node.js | `package.json` | <https://github.com/actions/setup-node> | `node-version-file: .nvmrc` |
| pnpm | `pnpm-lock.yaml` | <https://github.com/pnpm/action-setup>, before setup-node | none, reads `packageManager` in `package.json` |
| Bun | `bun.lock` | <https://github.com/oven-sh/setup-bun> | `bun-version-file: package.json` |
| Deno | `deno.json` | <https://github.com/denoland/setup-deno> | `deno-version-file: .dvmrc` |
| Python with uv | `uv.lock` | <https://github.com/astral-sh/setup-uv> | none, uv reads `.python-version` |
| Python with pip | `requirements.txt`, `pyproject.toml` | <https://github.com/actions/setup-python> | `python-version-file: .python-version` |
| Go | `go.mod` | <https://github.com/actions/setup-go> | `go-version-file: go.mod` |
| Go linting | `.golangci.yml` | <https://github.com/golangci/golangci-lint-action> | none |
| Java, Kotlin | `pom.xml`, `build.gradle*` | <https://github.com/actions/setup-java> | `java-version-file: .java-version`, plus `distribution` |
| Gradle | `gradlew` | <https://github.com/gradle/actions> (`/setup-gradle`) | none, uses the wrapper |
| .NET | `*.csproj`, `*.sln` | <https://github.com/actions/setup-dotnet> | `global-json-file: global.json` |
| Ruby | `Gemfile` | <https://github.com/ruby/setup-ruby> | none, reads `.ruby-version` |
| PHP | `composer.json` | <https://github.com/shivammathur/setup-php> | `php-version-file: .php-version` |
| Rust | `Cargo.toml` | <https://github.com/actions-rust-lang/setup-rust-toolchain> | none, reads `rust-toolchain.toml` |
| Flutter | `pubspec.yaml` | <https://github.com/subosito/flutter-action> | `flutter-version-file: pubspec.yaml` |
| Swift | `Package.swift` | <https://github.com/swift-actions/setup-swift> | `swift-version` |

For a stack that is not listed, find the action maintained by the language or tool project itself, check that it is not archived, and run the script on it.

### Publishing

| Purpose | Repository |
| --------- | ------------ |
| Build and push images | <https://github.com/docker/setup-buildx-action>, <https://github.com/docker/login-action>, <https://github.com/docker/metadata-action>, <https://github.com/docker/build-push-action> |
| GitHub Pages | <https://github.com/actions/configure-pages>, <https://github.com/actions/upload-pages-artifact>, <https://github.com/actions/deploy-pages> |
| GitHub releases | <https://github.com/softprops/action-gh-release>, <https://github.com/googleapis/release-please-action> |
| Coverage | <https://github.com/codecov/codecov-action> |

## Runtimes

Keep the version the repo already declares. If it declares none, create the version file with the newest supported release; for Node.js, Java and .NET take the newest **LTS** release.

```bash
# <product>: nodejs, python, go, oracle-jdk, dotnet, ruby, php, rust, ...
curl -s https://endoflife.date/api/v1/products/<product>/ |
  jq -r '.result.releases[] | select(.isMaintained) | [.name, .latest.name, (if .isLts then "LTS" else "" end)] | @tsv'
```

## Packages and tools

| Ecosystem | Latest version | Upgrade a project |
| ----------- | ---------------- | ------------------- |
| npm, pnpm | `npm view <pkg> version` | `pnpm up --latest`, `npx npm-check-updates -u` |
| Python | `curl -s https://pypi.org/pypi/<pkg>/json \| jq -r .info.version` | `uv lock --upgrade` |
| Rust | `cargo info <crate>` | `cargo update` |
| Go | `go list -m -versions <module>` | `go get -u ./...` |
| Any GitHub project | `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name` | |

## Document formats

| Placeholder | Source |
| ------------- | -------- |
| `<covenant-version>` | <https://www.contributor-covenant.org/version/>, repository <https://github.com/EthicalSource/contributor_covenant> (its release list lags behind the published versions) |
| `<cff-version>` | <https://github.com/citation-file-format/citation-file-format> |
| License text | `gh api licenses/<spdx-id> --jq .body`, catalogue at <https://github.com/github/choosealicense.com> |

`version: 2` in `dependabot.yml` is the file format, not a release. Leave it as it is.
