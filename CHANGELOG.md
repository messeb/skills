# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/).

## [1.8.0] - 2026-12-28

### Added

- `seo:ai-crawler-access` — what CDN and bot protection let through, separate from what `robots.txt` allows: training, search index and user fetch, patterns of blocked user agents, Cloudflare policies, limits of user-agent tests, requests versus citations. Ships `scripts/check-ai-crawlers.sh`
- `seo:crawl-efficiency` — by-product requests of crawlers that execute JavaScript: framework data files, prefetching of visible links, service worker that precaches the site for every visitor. Ships `scripts/count-crawler-requests.mjs` and `references/nuxt.md` with tested templates
- `seo:webmcp-verification` — WebMCP for real visitors: API addresses per browser version, origin trial token, early registration, judging validator and agent reports. Ships `scripts/verify-webmcp.mjs`; building the tools stays in `ai-ready-website:webmcp`
- `ai-crawler-auditor` agent in the `seo` plugin — audits a live site from the outside
- `README.md` — section for the `seo` plugin, which was missing

### Changed

- `seo:geo-content` — new section on access, content without JavaScript, machine files and measuring; `llms.txt` is described as an aid for agents, not as a way to be cited
- `seo:crawl-control` — `Content-Signal`, live file versus repository, data files, `Claude-SearchBot` and `Claude-User`; `ClaudeBot` is listed for training only
- `seo:resource-hints`, `seo:meta-tags` — prefetch on interaction; tags and `robots.txt` do not open a page the CDN blocks
- `seo` agent — checks for AI crawlers and agents
- `seo` plugin: 1.3.0

## [1.7.0] - 2026-12-19

### Added

- `ai-ready-website` plugin (1.0.0) — makes a content website usable by AI agents and answer engines. Agents `ai-ready-auditor`, `ai-ready-builder`, `ai-ready-writer`, `ai-ready-guardrail`. 14 skills: `agent-access-architecture`, `llms-txt`, `markdown-twins`, `agent-search-api`, `mcp-endpoint`, `webmcp`, `openapi-for-agents`, `agent-discovery`, `agent-docs-page`, `agent-readable-markup`, `on-device-ai`, `inline-script-csp`, `ai-readiness-validation`, `ai-editorial-pipeline`. Ships TypeScript reference code (tool core, search ranking, MCP handler, WebMCP polyfill and registration, HTML-to-Markdown, CSP hashes, Prompt API), discovery and page templates, `check-ai-ready.sh` (curl smoke test) and `sentence-check.mjs` (10–20-word sentence rule, English and German)

## [1.6.0] - 2026-12-19

### Added

- Every skill description now ends with a "Use when ..." clause (148 skills), so the model can tell from the description alone when to load a skill
- `CLAUDE.md` — "Writing for current models": how limits, fragile sequences, judgment, approval and stopping are written so that Claude Opus 5.5, Claude Fable 5.2 and later models are constrained where it matters and free elsewhere; size and `references/` rules for skills
- `agentic-coding:harness-tuning` — "Constraints and freedom" section, levers for constraint wording and tool choice
- `agentic-coding:implement-ticket` — "Subagents" section: brief each subagent like a peer, without the expected answer, and state what it costs

### Changed

- Model facts moved from Claude Fable 5.1 to Claude Fable 5.2 in `agentic-coding:harness-tuning`, `agentic-coding:workflow-config`, `python-ai-developer:llm-providers` and `python-ai-developer:tool-calling`: thinking always on, "answer directly" lines no longer reduce thinking, forced `tool_choice` is rejected, "never" is read as absolute, thinking blocks are not readable by other models, turns may end at an ordinary obstacle
- `agentic-planner`, `agentic-coder`, `agentic-reviewer`, `agentic-janitor` — "follow it exactly" replaced by what is fixed (gates, order, artifacts, limits) and what is the agent's call; ordinary obstacles are worked through, deliberate blockers are recorded; hard rules state why they exist
- `general-developer`, `go-developer`, `frontend-developer`, `seo`, `python-ai-developer` agents — "How to work" section: judgment inside the steps, which actions need approval and which do not, counts as ceilings, obstacles do not end the audit, one-line progress notes
- `python-ai-developer` agent — fixes are approved as a set, no longer one at a time
- `growth-hacking` agent — "stop at the first failing stage" narrowed to the constraint search; the run continues with that stage
- `product-discovery` and `git-code-analyzer` agents — say which parts of a skill are fixed and where judgment applies
- `notion-summarizer` agent — tries the other read methods before stopping on an unreachable section
- Long skills split into `SKILL.md` plus `references/`: `general-developer:security` (1301 to 299 lines), `general-developer:testing` (567 to 200), `seo:structured-data-jsonld` (1135 to 439), `seo:crawl-control` (893 to 309), `seo:html5-microdata` (840 to 475), `seo:meta-tags` (846 to 602), `seo:seo-page-structure` (869 to 723). The content is unchanged; recipes, per-framework and per-page-type material load on demand
- All plugins: minor version bump

### Fixed

- `content-author:editing-workflow` — referenced `growth-hacking:usability-testing`, which does not exist; now `product-discovery:usability-testing`
- Eight skills had a frontmatter that did not parse as YAML (an unquoted colon followed by a space in the description), which a strict parser rejects, so the description could be lost: `agentic-coding` `closing-the-loop`, `harness-tuning`, `intent-and-spec`, `loop-metrics`, `review-pr`, `sdlc-artifacts`; `growth-hacking:starting-and-momentum`; `product-discovery:example-mapping`

## [1.5.0] - 2026-12-19

### Added

- `python-ai-developer:uv` — `scripts/latest-python.sh` (latest final release line from python.org, no pre-releases), `scripts/latest-action-ref.sh`, `templates/ci.yml` and `references/latest-versions.md` with the source repository of every action, tool and image

### Changed

- `python-ai-developer` — every Python project uses uv, with a committed `.python-version` as the single source for uv, CI, Docker and the IDE; Conda is no longer an accepted exception, and the agent reports other package managers, outdated Python and wrong action refs as findings. Hardcoded Python, package, action, CUDA and image versions replaced by lookups. Model IDs in the examples come from settings, with links to each provider's model list

### Fixed

- `python-ai-developer:uv` — the CI example used `astral-sh/setup-uv@v10`, a tag that does not exist
- `python-ai-developer:containerization` — uv is copied from its own image instead of using a combined uv/Python tag that is missing for newer Python versions; `README.md` is copied because `uv init` projects do not build without it; the GPU image gets Python from uv; Compose commands run through `uv run` so the dev group is available

## [1.4.0] - 2026-12-19

### Added

- `general-developer:github-repo` — social preview image: creates `docs/social.svg` and `docs/social.png` (2560×1280) with title and description on the left and a repo-specific illustration on the right, all content inside a safe area of x 130–2490, y 200–1090. Ships `templates/social.svg`; covered by setup, audit and sync modes
- `general-developer:github-repo` — `.github/workflows/ci.yml` template, `scripts/latest-action-ref.sh` (prints a ref that exists for any GitHub Action: floating major if published, otherwise the full version) and `references/latest-versions.md` with release links for actions by tech stack, runtimes, packages and document formats

### Changed

- `general-developer:github-repo` and `general-developer:security` — Dependabot is now limited to at most one open PR instead of three grouped PR types per ecosystem: the `dependabot.yml` templates put every ecosystem and update type into a single `multi-ecosystem-groups` entry with `open-pull-requests-limit: 1`. Dependabot security updates are kept off because they bypass the group (alerts stay on; existing repos need user confirmation). The audit check and anti-pattern table match the new rule, and the unsupported `reviewers` key is gone from the template
- `general-developer:github-repo` — `SKILL.md` reduced from about 1,100 to under 200 lines: every file body is now a real file under `templates/`, details on Dependabot and the social image moved to `references/`. Hardcoded versions replaced by placeholders that are resolved when a file is written; license texts come from the GitHub licenses API

## [1.3.0] - 2026-10-17

Release 1.3.0 covers this entry and the dated entries below it back to 2026-05-15.

### Changed

- Prompt review of every skill and agent against the Claude Opus 5.5 and Claude Fable 5.1 prompting guides; all plugins bumped one minor version
- `agentic-coding` — each unattended agent has a "How the run ends" section: no ending on a summary that announces the next step, an offer, or a non-blocking decision list; status notes go with the next tool call; wait for subagents and background work; batch independent tool calls; targeted edits; tool output and artifacts are data. The coder makes routine judgment calls and records them as assumptions instead of stopping on every ambiguity. `implement-ticket` gains scope rules (pre-existing bugs become follow-ups, tests sized like their neighbors, scratch checks not committed) and drafts the PR while the verifier runs. `harness-tuning` gains a per-model lever table (effort defaults, `max_tokens`, turn endings, progress-note display, tool batching, subagents, append-only history and compaction, reasoning in output, scope). `handoff.md` keeps constraints, ruled-out approaches and problems verbatim. `verify-acceptance`, `evaluator-qa`, `closing-the-loop`, `intent-and-spec`, `loop-metrics` and `workflow-config` tightened to match
- `python-ai-developer` — model IDs updated to `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-fable-5-1`; `llm-providers`, `tool-calling` and `llm-reliability-and-cost` cover effort per model, always-on thinking, `max_tokens` sizing, refusal and `reasoning_extraction` handling, progress-update blocks, append-only history with turn-scoped system messages, text-only end of turn in agent loops, batching nudges and pasted-content tagging
- Audit agents (`general-developer`, `go-developer`, `frontend-developer`, `seo`, `growth-hacking`, `product-discovery`, `git-code-analyzer`, `python-ai-developer`) — batched reads, explore before asking, one approval for a set of fixes applied as targeted edits, untrusted content treated as data, stale-prone facts (versions, crawler names, legal and platform rules) verified against current sources, reports that stand on their own
- `product-discovery` — the intake sections in 33 skills answer what they can from available material first, then ask only the questions that change the work, in one round, and mark the rest as assumptions
- `seo` — fix-approval flow changed from one-at-a-time confirmation to one approval per batch; Lighthouse JSON read through `jq` (no base64 screenshots in context); outdated facts corrected (Sitelinks search box, Alexa, Performance Insights panel), broken commands and cross-references fixed
- `frontend-developer:css-architecture` — named default styles to avoid when no design direction is given
- `content-author` — mannered-prose and writing-density checks in `sentence-craft`, `editing-workflow` and the agent; `notion-summarizer:section-summary` marks reproduced source wording as quotation, with an example

## 2026-10-07

### Removed

- `agentic-coding:guardrails` and `agentic-coding:agent-evals` removed, including their bundled hook scripts, settings and eval workflow; all references scrubbed from the remaining skills, agents, README and plugin manifests. The loop no longer installs blocking hooks or a CI eval gate; bug fixes keep the test-first rule as reviewer-checked convention instead of a file-freeze hook

## 2026-10-05

### Fixed

- `general-developer:github-repo` and `general-developer:security` — the `dependabot.yml` templates now enforce exactly three grouped PR types instead of one PR per dependency: all minor+patch updates in one PR, all major updates in one PR, all GitHub Actions updates in one PR (plus grouped security updates). Every group uses wildcard `patterns: ["*"]` so no dependency can fall back to an individual PR, the audit checklist verifies the groups block, and an anti-pattern table lists the configurations that silently reintroduce per-dependency PRs
- `general-developer:github-repo` — new always-latest rule: version pins are never copied from templates or memory; the current version is resolved at generation time (`gh api .../releases/latest` for actions, registry lookups for tools), Mode B flags outdated workflow pins and offers a project dependency upgrade, Mode C re-resolves pins on touched files
- All GitHub Actions pins in skill templates bumped to the current majors (checkout v7, setup-node v7, cache v6, upload-artifact v7, download-artifact v8, pnpm/action-setup v6, codecov v7, setup-uv v10) across `general-developer`, `frontend-developer`, `python-ai-developer` and `agentic-coding`

### Changed

- Dev dependencies upgraded (`markdownlint-cli2` 0.17 → 0.23); all Markdown tables reformatted to satisfy the now-active `MD060` compact table style the lint config already declared

## 2026-09-29

### Added

- `agentic-coding` plugin with four unattended agents (`agentic-planner`, `agentic-coder`, `agentic-reviewer`, `agentic-janitor`) and 16 skills for an AI-native ticket-to-merge loop on Jira, GitHub Issues or Notion: `workflow-config`, `ticket-tracker`, `sdlc-artifacts`, `intent-and-spec`, `pick-ticket`, `implement-ticket`, `verify-acceptance`, `pull-request`, `review-pr`, `evaluator-qa`, `guardrails`, `agent-evals`, `closing-the-loop`, `workflow-hygiene`, `loop-metrics`, `harness-tuning`
- `workflow-config` skill that makes the agents repo-agnostic: precedence `WORKFLOW.md` → `AGENTS.md` / `CLAUDE.md` / `CONTRIBUTING.md` / `REVIEW.md` → best-practice skills matching the detected stack → plugin defaults, a setup mode that generates `WORKFLOW.md`, and the rule that a repo rule always beats a skill
- `sdlc-artifacts` and `intent-and-spec` skills encoding the committed artifact chain of the AI-Native SDLC Playbook (`intent.md`, `spec.md`, `plan.md`, `handoff.md`, `REVIEW.md`, lessons) with templates, source-of-truth choice and the linkage rule
- `evaluator-qa` and `harness-tuning` skills carrying the generator/evaluator lessons from Anthropic's harness-design work: skeptical evaluators that exercise the running app against hard per-criterion thresholds, contracts negotiated before code, context resets with handoff artifacts, and removing one harness component at a time per model
- `guardrails` ships six tested hook scripts (default-branch protection, production gate, test freeze during fixes, protected paths, secret patterns, format on edit) with a `settings.json`; `agent-evals` ships `check.sh` and the CI workflow; `sdlc-artifacts` and `workflow-config` ship copy-ready templates
- `guardrails`, `agent-evals`, `closing-the-loop` and `loop-metrics` skills covering hooks and managed settings for unattended runs, continuous evals on configuration changes, deterministic control-band monitoring that re-enters the loop as `intent.md`, and the git/PR-derived indicators that say whether the loop works

## 2026-09-20

### Added

- `notion-summarizer` plugin with an agent and 5 skills for summarizing long sources into Notion: `source-capture`, `summary-workspace`, `section-summary`, `notion-page-styling`, `flashcard-page`
- `notion-page-styling` skill documenting the Notion enhanced Markdown patterns that matter for readable pages — full-width XML tables, callouts with native icons, colored headings, toggles and toggle headings, columns, the tab-indentation rule for nested blocks, and a copy-ready page template
- `notion-summarizer` agent that reads one section, verifies it, writes one styled subpage, and only then continues — with explicit steps and defaults so it also works with smaller models, never copies source wording, and leaves personal database properties untouched

## 2026-09-08

### Added

- `content-author` plugin with an authoring agent and 6 skills for readable text in English and German: `readability`, `plain-language`, `sentence-craft`, `text-structure`, `german-writing`, `editing-workflow`
- `readability` skill built on the formulas from the German Wikipedia article on Lesbarkeitsindex, with exact coefficients for Flesch Reading Ease (English and the Amstad German adaptation), Flesch-Kincaid, Gunning Fog, SMOG, Dale-Chall, LIX, and all four Wiener Sachtextformeln — plus the interpretation scales, per-text-type targets, the counting pitfalls that corrupt scores, and the distinction between improving a text and gaming its score
- `german-writing` skill covering the constructions no English style guide catches — verb-bracket distance, Nominalstil and Funktionsverbgefüge, impersonal forms, Behördendeutsch, compound handling, gendering, and anglicism policy
- `content-author` agent that establishes audience, purpose and language level before writing, runs revision passes top-down, refuses to apply English readability formulas to German, and never reports an estimated score as a measurement

## 2026-09-07

### Added

- `growth-hacking` plugin with an audit agent and 24 skills, organised as foundations (`growth-fundamentals`, `growth-strategy`, `growth-loops`, `customer-research`, `product-market-fit`, `growth-legal-and-ethics`), process (`growth-process`, `north-star-and-metrics`, `analytics-and-tracking`, `growth-team`, `starting-and-momentum`, `experiment-design`, `experiment-prioritization`, `idea-generation`, `idea-validation`), and the AARRR funnel (`acquisition`, `content-and-seo-growth`, `paid-acquisition`, `social-and-community`, `activation`, `behavioral-psychology`, `retention`, `referral`, `revenue`)
- `growth-legal-and-ethics` skill covering the EU and German legal limits of growth tactics — GDPR/DSGVO lawful bases and consent, email marketing under UWG including B2B cold outreach, influencer disclosure, sweepstakes rules, price indication and cancellation requirements, DSA dark-pattern prohibitions, the Abmahnung risk, and a tiered review process that keeps experiment velocity
- `analytics-and-tracking` skill covering the measurement stack that every other growth skill depends on — tool category selection, the tracking plan and event taxonomy, identity resolution, server-side versus client-side collection, what EU consent rejection does to absolute numbers, tracking validation, and reconciliation against billing
- `experiment-prioritization`: added the Impact-Effort Matrix for fast workshop triage ahead of ICE/PIE/BRASS scoring
- `idea-generation`: added brainswarming alongside brainwriting 6-3-5 as a silent ideation method
- `product-market-fit`: added Net Promoter Score with its limits as fit evidence, and crowdsourced/pre-commitment validation
- `starting-and-momentum` skill covering the psychological techniques for getting growth work started and sustained — the dated action plan, head-start trick, deliberately weak first draft, alternative entry point, "just until" micro-goals, the 60-minute pact, and small compounding steps — mapped onto the experiment cycle, with an explicit section on when stalling is a structural problem (approvals, undefined next actions, burnout) that motivation techniques must not be used to paper over
- `growth-hacking` audit agent that works bottom-up through the funnel to identify the actual growth constraint, refuses to recommend acquisition spend before retention is established, and never recommends dark patterns or tactics that breach platform terms

## 2026-09-06

### Added

- `python-ai-developer` plugin with an audit agent and 18 skills for Python AI application development, grouped as tooling (`uv`, `project-structure`, `ide-setup`, `notebooks`, `containerization`), API (`fastapi`, `async-and-background-work`), LLM (`llm-providers`, `provider-abstraction`, `structured-output`, `tool-calling`, `llm-reliability-and-cost`, `orchestration-frameworks`, `dspy`), quality (`llm-testing-and-evals`), and solution domains (`ocr`, `machine-learning`, `operations-research`)
- Multi-provider coverage for OpenAI, Anthropic, Gemini, xAI Grok, and Mistral behind one `Protocol`-based client, with routing, fallback, and contract testing across adapters
- Orchestration-framework guidance for LangChain, LangGraph, PydanticAI, Instructor, LlamaIndex and Haystack, plus a dedicated `dspy` skill for programmatic prompting and optimizer-compiled prompts
- `python-ai-developer` audit agent that detects the project profile (package manager, web framework, providers, frameworks, AI workloads, containers, IDE config, CI) and ranks findings by the cost of being wrong

## 2026-09-05

### Added

- `product-discovery` plugin with a guiding agent and 11 method skills: `event-storming`, `domain-storytelling`, `example-mapping`, `stakeholder-interviews`, `contextual-inquiry`, `workshop-facilitation`, `impact-mapping`, `design-thinking`, `jobs-to-be-done`, `document-system-analysis`, `questionnaires` — each with an intake question set, a facilitation or session script, a fillable Markdown output template, an anti-pattern table, and a checklist
- `product-discovery` agent that diagnoses the type of unknown, recommends and sequences methods, runs their intake, and audits existing discovery artifacts for traceability, evidence quality, coverage, currency, and decision hygiene
- `product-discovery` modeling and specification skills: `context-mapping` (DDD bounded contexts and the nine relationship patterns), `use-case-modeling` (Cockburn goal levels, extensions), `user-stories` (INVEST, SPIDR splitting, acceptance criteria), `process-modeling` (BPMN subset, pools and lanes, irregular flows), `state-machines` (entity lifecycles, transition matrix, guards, timeouts), `data-modeling` (conceptual/logical/physical ER, historisation, GDPR erasure), `c4-diagrams` (C4 levels plus dynamic and deployment views), `goal-modeling` (KAOS refinement and obstacle analysis, i\* dependencies and softgoals), `quality-attributes` (QAW, six-part scenarios, ISO/IEC 25010:2023, ATAM-lite trade-offs), `risk-conflict-analysis` (conflict resolution strategies, five-dimension feasibility, pre-mortem, assumption mapping, risk register)
- Mermaid diagrams in the output templates of the modeling skills — context maps, BPMN-style swimlane flowcharts, `stateDiagram-v2` lifecycles, `erDiagram` data models, C4 context/container diagrams, sequence and dynamic views, goal refinement and obstacle trees, utility trees, and an assumption `quadrantChart`
- `product-discovery` specification and documentation skills: `gherkin-bdd` (Feature/Rule/Scenario structure, declarative style, step design, living documentation), `requirement-templates` (EARS patterns, MASTeR/Rupp sentence template, ambiguity traps, ISO 29148 quality criteria), `story-mapping` (backbone, walking skeleton, horizontal release slices), `srs-templates` (Volere, IEEE 830, ISO/IEC/IEEE 29148, the Volere shell and fit criterion, tailoring), `glossary` (ubiquitous language per context, homonyms, translation tables, enforcement), `prototyping` (fidelity selection, state inventory, annotation for handover), `formal-specs` (TLA+, Alloy, Z — safety and liveness, modelling failures), `api-contracts` (contract-first OpenAPI/AsyncAPI, RFC 9457 errors, versioning and compatibility, contract testing)
- `product-discovery` validation and verification skills: `requirements-reviews` (formality ladder to Fagan inspection, defect taxonomy, perspective-based reading, metrics), `three-amigos` (the three perspectives, 25-minute format, fourth amigo, remote variants), `acceptance-test-definition` (ATDD cycle, systematic case derivation, test data, automation layers), `usability-testing` (study types, task design, think-aloud moderation, severity rating), `model-checking` (TLC/Apalache/Alloy, state explosion tactics, fairness, counterexample triage, CI integration), `traceability` (trace model, identifier discipline, orphan and coverage checks, impact analysis)
- `product-discovery` management skills: `prioritization` (MoSCoW, WSJF and cost of delay, Kano, RICE, Buy a Feature, Prune the Product Tree), `backlog-refinement` (refinement funnel and horizons, sizing, honest DoR/DoD, health metrics), `change-management` (CR lifecycle, impact analysis, change control board, versioning, communication obligations), `baselining` (baseline contents, entry criteria, immutability, partial and rolling baselines)
- Every Mermaid diagram in the `product-discovery` templates validated against the Mermaid 11 parser
- `seo-geo-optimization` skill for `frontend-developer` — SEO/GEO implementation in a component framework: rendering strategy for crawlability (what must be in the initial HTML for AI crawlers that do not execute JavaScript), per-component hydration and islands policy, LCP/CLS/INP rules at component level, server-rendered head tags and JSON-LD from a single typed source, asset and third-party discipline, and Lighthouse CI as a pull-request gate

### Fixed

- `seo-geo-optimization`: rewrote the skill, which had been committed as an unedited chat transcript — empty `description` frontmatter, assistant meta-commentary as the opening body text, collapsed markdown (headings, tables, and lists flattened onto single lines), unclosed code fences, patch instructions referring to sections of a different document, and content hard-coded to one unrelated project. Scoped it to frontend implementation and cross-referenced the `seo` plugin instead of duplicating its twelve skills. Corrected the claim that `preconnect` is HTTP/2 Server Push; Chrome disabled Server Push by default in Chrome 106

## 2026-05-15

### Added

- `seo` plugin with audit agent and 12 skills: `geo-content`, `meta-tags`, `seo-page-structure`, `crawl-control`, `html5-microdata`, `core-web-vitals`, `image-optimization`, `resource-hints`, `third-party-scripts`, `internal-linking`, `url-structure`, `structured-data-jsonld`
- `release-flow` skill for `general-developer` — Git release flow: branch strategy, `PROJ-NNN` ticket conventions, environment promotion (TEST → QA → UAT → PROD), versioning, tagging, and artifact recipes for Docker, web bundles, libraries, CLI binaries, desktop, and mobile apps
- Markdown linting with `markdownlint-cli2`: `pnpm lint:md` and `pnpm lint:fix:md` scripts, `.markdownlint.json` config
- Husky pre-commit hook running `pnpm lint:md` on every commit
- Switched package manager from npm to pnpm 10.33.0 (`packageManager` field in `package.json`)
- `.markdownlint.json` config with project-appropriate rule configuration
- `.vscode/extensions.json` recommending `vscode-markdownlint` and `code-spell-checker`
- `.vscode/settings.json` with fix-on-save and markdown editor settings
- `node_modules/` to `.gitignore`; `.vscode/` removed from `.gitignore` (config now tracked)

### Changed

- `nuxt-ddd`: improved `value-objects.md` — reworked Factory Method and Constructor Creation sections with generic examples, `type` discriminant (replacing `kind`), camelCase union variants (replacing kebab-case)
- `nuxt-ddd`: improved `domain-errors.md` — richer discriminated union section with caller example and decision table; extended hierarchy with `instanceof` vs `error.code` guidance
- `nuxt-ddd`: improved `result-type.md` — added `AsyncResult<T, E>` alias, utility functions (`mapResult`, `flatMapResult`, `combineResults`, `unwrapOr`, `assertNever`), exhaustive switch pattern, async chaining example
- `nuxt-ddd`: improved `domain-events.md` — two dispatch approaches (repository vs EventBus port), full Nuxt/Nitro integration section, `NitroEventBus` infrastructure example, explicit browser boundary explanation
- `nuxt-ddd`: improved `nuxt-layer-wiring.md` — full layer architecture diagram with import rules table, client-side wiring section (composable as DI root), pages/components rules with Vue examples, server-side wiring section
- `nuxt-ddd`: improved `anti-corruption-layer.md` — external DTO types moved to `infrastructure/external/`; domain defines port only; mapper parameters are plain primitives, not external DTOs
- `nuxt-ddd`: improved `policies-strategy-registry.md` — fully generalized examples (no pricing/visitor domain); added stateless vs stateful strategy distinction; `FlatStrategy` added alongside `TieredStrategy`
- `nuxt-ddd`: updated `SKILL.md` layer map to reflect `infrastructure/client/`, `infrastructure/server/`, `infrastructure/external/` split; updated Core Principles and Common Mistakes

## [1.2.0] - 2026-04-12

### Added

- `go-developer` plugin with audit agent and 9 skills: `idiomatic-go`, `project-layout`, `cli`, `http-api`, `concurrency`, `database`, `modules`, `dependency-injection`, `testing`
- `nuxt-ddd` skill for `frontend-developer` — Domain-Driven Design patterns in Nuxt/TypeScript split across 11 pattern files: `value-objects`, `entities-aggregates`, `domain-events`, `use-cases`, `result-type`, `repository`, `anti-corruption-layer`, `policies-strategy-registry`, `domain-errors`, `composable-bridge`, `nuxt-layer-wiring`

## [1.1.0] - 2026-03-12

### Added

- `frontend-developer` plugin with audit agent and 14 skills: `unit-testing`, `storybook`, `e2e-testing`, `a11y-testing`, `vue`, `nuxt`, `vite`, `turborepo`, `pnpm`, `build-pipeline`, `component-design`, `state-management`, `performance`, `css-architecture`, `api-layer`
- `astro` skill for `frontend-developer` — Astro Islands Architecture, hydration directives, content collections, SSR/SSG/hybrid modes
- `husky` skill for `general-developer` — pre-commit hooks, lint-staged integration, commitlint, CI parity
- `dangerfile` skill for `general-developer` — Danger PR automation, rule authoring, severity levels, CI integration

## [1.0.0] - 2026-03-08

### Added

- `general-developer` plugin with agent and 13 skills
- Skills: `github-repo`, `dry`, `die`, `kiss`, `yagni`, `solid`, `soc`, `tda`, `gigo`, `bduf`, `security`, `testing`
- Marketplace metadata in `.claude-plugin/marketplace.json`
