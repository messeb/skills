# messeb Skills

A Claude Code plugin marketplace that provides plugins that add skills and agents usable in both [**Claude Code CLI**](https://code.claude.com/docs/en/overview) and [**GitHub Copilot CLI**](https://github.com/features/copilot/cli).

---

## Installation

### Add the marketplace

Register this marketplace as a source in Claude Code:

```bash
/plugin marketplace add https://github.com/messeb/skills
```

### Install a plugin

```bash
/plugin install general-developer@messeb
```

### Remove the marketplace

```bash
/plugin marketplace remove messeb --force
```

---

## Available Plugins

### `general-developer`

Language-agnostic software engineering principles applicable to any codebase and technology stack.

#### Installation

```bash
/plugin install general-developer@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `general-developer` | Audits a codebase against all skills, produces a structured report with severity-ranked findings, and offers to apply fixes |

#### Skills

| Skill | Description |
| ------- | ------------- |
| `github-repo` | Sets up, audits, or syncs all GitHub repository files (README, LICENSE, community files, CI workflow, Dependabot, social preview image, and more) from templates, always with the latest action and runtime versions |
| `dry` | Don't Repeat Yourself — identifies knowledge duplication |
| `die` | Duplication Is Evil — detects structural and logical duplication by failure mode |
| `kiss` | Keep It Simple — flags over-engineering and unnecessary complexity |
| `yagni` | You Aren't Gonna Need It — prevents speculative development |
| `solid` | SOLID principles — single responsibility, open/closed, Liskov, interface segregation, dependency inversion |
| `soc` | Separation of Concerns — evaluates layering and boundary clarity |
| `tda` | Tell Don't Ask — identifies procedural logic that should be encapsulated in objects |
| `gigo` | Garbage In, Garbage Out — reviews input validation and data quality boundaries |
| `bduf` | Big Design Up Front — identifies over-planned, under-iterated architecture |
| `security` | OWASP Top 10, secrets management, authentication, and dependency hygiene |
| `testing` | Testing pyramid balance, coverage gaps, and test anti-patterns |
| `husky` | Husky pre-commit hooks — lint-staged integration, commitlint, hook timing, and CI parity |
| `dangerfile` | Danger PR automation — rule authoring, severity levels, actionable messaging, and CI integration |

### `frontend-developer`

Skills and an audit agent for modern frontend development — Vue, Nuxt, React, Vite, Turborepo, pnpm, testing, accessibility, performance, and more.

#### Installation

```bash
/plugin install frontend-developer@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `frontend-developer` | Audits a frontend codebase against all skills, detects the project stack, produces a structured report with severity-ranked findings grouped by Testing / Framework / Tooling / Architecture, and offers to apply fixes |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Testing | `unit-testing` | Component and composable unit tests with Vitest/Jest, Vue Test Utils, React Testing Library, mocking, and test data factories |
| Testing | `storybook` | Story authoring with CSF3, interaction tests, accessibility checks, and visual regression with Chromatic |
| Testing | `e2e-testing` | Playwright end-to-end tests — page objects, auth state reuse, network interception, and CI integration |
| Testing | `a11y-testing` | WCAG 2.1 AA compliance, axe-core, keyboard navigation, ARIA patterns, and screen reader testing |
| Framework | `vue` | Vue 3 Composition API, reactivity model, composables, `<script setup>`, performance, and common pitfalls |
| Framework | `nuxt` | Nuxt 3 rendering modes (SSR/SSG/ISR/hybrid), `useFetch`, routing conventions, middleware, and SEO |
| Tooling | `vite` | Vite config best practices — plugins, environment variables, chunk splitting, and build optimization |
| Tooling | `turborepo` | Turborepo monorepo setup — `turbo.json` pipeline, caching strategy, task dependencies, and CI integration |
| Tooling | `pnpm` | pnpm workspace — catalog for centralized versions, filtering, lockfile discipline, and Changesets |
| Tooling | `build-pipeline` | Full GitHub Actions CI/CD — lint, type-check, test, build, preview deploy, E2E gate, and release stages |
| Architecture | `component-design` | Props API design, slots, atomic design, avoiding prop drilling, headless components, and compound patterns |
| Architecture | `state-management` | Choosing between local state, TanStack Query (server state), Pinia/Zustand (global state), and form libraries |
| Architecture | `performance` | Core Web Vitals, bundle analysis, code splitting, image optimization, list virtualization, and rendering performance |
| Architecture | `css-architecture` | Design tokens, Tailwind CSS, CSS Modules, scoped styles, dark mode, and specificity management |
| Architecture | `api-layer` | Typed HTTP client, OpenAPI codegen, centralized error handling, token refresh, and MSW for testing |
| Framework | `astro` | Astro Islands Architecture — hydration directives, content collections, SSR/SSG/hybrid modes, and cross-island state |
| Architecture | `nuxt-ddd` | Domain-Driven Design in Nuxt/TypeScript — value objects, entities, aggregates, domain events, use cases, Result type, repositories, policies, strategy registry, anti-corruption layer, composable bridge, and full client/server layer wiring |
| Architecture | `seo-geo-optimization` | SEO/GEO in a component framework — rendering strategy for crawlability, hydration and islands policy, LCP/CLS/INP at component level, server-rendered head tags and JSON-LD, Lighthouse CI as a PR gate |

### `go-developer`

Skills and an audit agent for Go CLI tools and backend services — idiomatic Go, project layout, Cobra CLI, HTTP APIs, concurrency, database access, modules, and testing.

#### Installation

```bash
/plugin install go-developer@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `go-developer` | Audits a Go codebase against all skills, detects the application type (CLI / HTTP API / mixed), produces a structured report with severity-ranked findings, and offers to apply fixes |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Language | `idiomatic-go` | Error handling, naming conventions, interface design, zero values, and common Go pitfalls |
| Structure | `project-layout` | Standard `cmd/` / `internal/` / `pkg/` layout, layer boundaries, config loading, and Makefile conventions |
| CLI | `cli` | Cobra commands and subcommands, Viper config, flag design, argument validation, shell completion, and graceful shutdown |
| Backend | `http-api` | Gin framework — server setup, route groups, middleware chain, request binding with validation, JSON responses, and health endpoints |
| Language | `concurrency` | Goroutines, channels, `context` cancellation, `sync` primitives, worker pools, and leak prevention |
| Data | `database` | GORM, sqlc, sqlx, and pgx — choosing the right tool, repository pattern, transactions, migrations, and connection pooling |
| Tooling | `modules` | `go.mod` / `go.sum`, dependency management, versioning, Go workspaces, vendoring, and private modules |
| Tooling | `dependency-injection` | Wire (compile-time DI by Google) and Fx (runtime DI by Uber) — providers, modules, lifecycle hooks, and interface binding |
| Quality | `testing` | Table-driven tests, subtests, `testify`, interface mocks, `httptest`, integration tests, benchmarks, and race detection |

---

### `seo`

Skills and two audit agents for SEO, GEO (Generative Engine Optimization) and Lighthouse-driven page quality, including the question whether AI crawlers and browser agents really reach a site. Three skills ship scripts that test a live site.

#### Installation

```bash
/plugin install seo@messeb
```

#### Agents

| Agent | Description |
| ------- | ------------- |
| `seo` | Audits a codebase against all skills of the plugin and reports findings with severity and fixes |
| `ai-crawler-auditor` | Audits a live site from the outside: access for AI crawlers, by-product requests, content in the HTML, WebMCP tools for normal visitors |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| AI | `geo-content` | Articles that AI answer engines can read and cite: access, direct answers, citable facts, E-E-A-T, schema, checklist |
| AI | `ai-crawler-access` | What CDN and bot protection really let through, per purpose (training, search index, user fetch); ships `check-ai-crawlers.sh` |
| AI | `webmcp-verification` | WebMCP live for visitors: API addresses, origin trial token, proof without flags; ships `verify-webmcp.mjs` |
| Crawling | `crawl-control` | `robots.txt`, `Content-Signal` and `sitemap.xml` |
| Crawling | `crawl-efficiency` | By-product requests of rendering crawlers: data files, prefetching, service-worker precache, with Nuxt templates; ships `count-crawler-requests.mjs` |
| Crawling | `url-structure` | Slugs, trailing slashes, parameters, host canonicalization, redirects, multi-locale patterns |
| Crawling | `internal-linking` | Site architecture, anchor texts, orphan detection, breadcrumbs |
| Page | `meta-tags` | Complete `<head>` for search, social previews and AI crawlers |
| Page | `seo-page-structure` | Semantic HTML, landmarks, heading hierarchy, page skeletons |
| Page | `structured-data-jsonld` | JSON-LD recipes per type, `@graph` patterns, mismatch prevention |
| Page | `html5-microdata` | Structured data as Microdata attributes |
| Performance | `core-web-vitals` | LCP, INP and CLS rules, budgets, Lighthouse CI |
| Performance | `image-optimization` | Formats, responsive images, priorities, alt texts |
| Performance | `resource-hints` | preconnect, preload, prefetch, fetchpriority, Speculation Rules |
| Performance | `third-party-scripts` | Analytics, tag managers and widgets without blocking the page |

---

### `product-discovery`

Skills and a guiding agent for product discovery and requirements elicitation — collaborative domain modeling, user research, stakeholder alignment, and validation at scale. Every skill asks for the idea, problem, and scope it needs, then produces a filled Markdown template.

#### Installation

```bash
/plugin install product-discovery@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `product-discovery` | Diagnoses what is actually unknown, recommends and sequences the right methods, runs their intake, produces the artifacts, and audits existing discovery work for traceability, evidence, coverage, and currency gaps |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Research | `stakeholder-interviews` | Stakeholder mapping, guide design, question types, laddering, note-taking, cross-interview synthesis |
| Research | `contextual-inquiry` | Field observation with the master/apprentice model — workarounds, artifacts, interruptions, work models, say/do gaps |
| Research | `jobs-to-be-done` | Job statements, four forces of switching, switch interviews, job maps, outcome statements and opportunity scores |
| Research | `questionnaires` | When to survey, sampling and bias, wording rules, scales, standard instruments (SUS, UMUX-Lite, NPS, CES), pilots, analysis |
| Framing | `design-thinking` | Personas and proto-personas, empathy maps, customer journey maps, POV statements and How Might We questions |
| Framing | `impact-mapping` | Why → who → how → what maps, measurable goals, behaviour-change impacts, deliverables as experiments, visible scope cuts |
| Framing | `goal-modeling` | KAOS AND/OR goal trees, requirements vs expectations vs domain properties, obstacle analysis, i\* dependency and softgoal models |
| Alignment | `workshop-facilitation` | JAD roles, workshop design backwards from the outcome, diverge/converge structure, decision protocols, conflict handling, hybrid setup |
| Analysis | `document-system-analysis` | Source inventory and trust ranking, regulatory traceability, legacy code archaeology, data and log analysis, contradiction handling |
| Analysis | `risk-conflict-analysis` | Conflict types and resolution strategies, five-dimension feasibility checks, pre-mortem, risk storming, assumption mapping, risk register |
| Domain modeling | `event-storming` | Big Picture / Process / Design level workshops — sticky-note grammar, facilitation script, timeboxes, bounded contexts and aggregates |
| Domain modeling | `domain-storytelling` | Pictographic actor / work-object / activity stories, scope axes, recording session script, glossary harvesting, derived requirements |
| Domain modeling | `context-mapping` | Bounded contexts, boundary heuristics, the nine DDD relationship patterns, Bounded Context Canvas, core/supporting/generic classification |
| System modeling | `process-modeling` | BPMN subset, pools and lanes, gateways, timers, exception and irregular flows, handoff and cycle-time measurement, Mermaid swimlanes |
| System modeling | `state-machines` | Entity lifecycles — states, events, guards, actions, invariants, complete transition matrix, timeouts, idempotency, derived test cases |
| System modeling | `data-modeling` | Conceptual / logical / physical ER models, identifiers and cardinality, 3NF and deliberate denormalisation, historisation, GDPR erasure |
| System modeling | `c4-diagrams` | C4 levels 1–4 plus landscape, dynamic and deployment views, abstraction discipline, legends, diagrams-as-code workflow |
| Specification | `use-case-modeling` | Cockburn goal levels, actors, preconditions and guarantees, main success scenario, extensions for every exception path |
| Specification | `user-stories` | Story formats, INVEST, the 3 C's, SPIDR and vertical splitting patterns, acceptance criteria styles, Definition of Ready/Done |
| Specification | `story-mapping` | Backbone of user activities, narrative flow vs detail axes, walking skeleton, horizontal release slices, scope negotiation |
| Specification | `example-mapping` | 25-minute four-colour card session — rules, examples, questions, split signals, Gherkin bridge |
| Specification | `gherkin-bdd` | Feature/Rule/Scenario structure, declarative vs imperative style, step definition design, tags, living documentation |
| Specification | `requirement-templates` | EARS patterns, the MASTeR/Rupp sentence template, ambiguity traps, ISO 29148 quality criteria, template selection |
| Specification | `srs-templates` | Volere, IEEE 830, ISO/IEC/IEEE 29148 — when a formal SRS is justified, the Volere shell and fit criterion, tailoring, approval |
| Specification | `glossary` | Ubiquitous language per bounded context, definition rules, homonyms and translation tables, harvesting and enforcement |
| Specification | `prototyping` | Fidelity selection, paper to Wizard of Oz to fake door, the state inventory (empty/loading/error/max), annotation for handover |
| Specification | `api-contracts` | Contract-first OpenAPI and AsyncAPI, resource and event modelling, RFC 9457 errors, versioning and compatibility, contract testing |
| Specification | `formal-specs` | TLA+/PlusCal, Alloy, and Z — when formal specification pays, safety and liveness properties, modelling failures, refinement |
| Specification | `quality-attributes` | Quality Attribute Workshop, six-part scenarios, ISO/IEC 25010:2023 checklist, utility trees, ATAM-lite trade-off and sensitivity points |
| Validation | `requirements-reviews` | The formality ladder from desk check to Fagan inspection, requirement defect taxonomy, perspective-based reading, review metrics |
| Validation | `three-amigos` | The three perspectives and their questions, the 25-minute format, when to add a fourth amigo, remote and asynchronous variants |
| Validation | `acceptance-test-definition` | ATDD cycle, systematic case derivation (partitions, boundaries, decision tables, state transitions), test data, automation layers |
| Validation | `usability-testing` | Study types and sample size, task design, think-aloud moderation, severity rating, benchmark metrics, accessibility testing |
| Validation | `model-checking` | TLC / Apalache / Alloy Analyzer, state explosion tactics, fairness, reading counterexamples, simulation, CI integration |
| Validation | `traceability` | Trace model and link types, identifier discipline, orphan and coverage checks, impact analysis, regulatory traceability |
| Management | `prioritization` | MoSCoW, WSJF and cost of delay, Kano, RICE, opportunity scoring, Buy a Feature, Prune the Product Tree, revisit triggers |
| Management | `backlog-refinement` | Refinement funnel and horizons, cadence, sizing approaches, honest DoR/DoD, refinement health metrics, backlog hygiene |
| Management | `change-management` | When change control is justified, the CR lifecycle, impact analysis, change control board, versioning, communication obligations |
| Management | `baselining` | What a baseline contains, entry criteria and approval, immutability and naming, partial and rolling baselines in agile delivery |

Every skill follows the same shape: an intake question set (idea, problem, scope, participants, constraints), the method or session script, a fillable Markdown output template with Mermaid diagrams where a diagram helps, an anti-pattern table, and a checklist.

---

### `python-ai-developer`

Skills and an audit agent for Python AI application development — project tooling with uv, FastAPI services, a provider-agnostic LLM layer across OpenAI, Anthropic, Gemini, Grok and Mistral, orchestration frameworks, OCR / ML / operations-research workloads, containers, IDE run-and-debug configuration, and notebooks.

#### Installation

```bash
/plugin install python-ai-developer@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `python-ai-developer` | Detects the project profile (package manager, framework, providers, AI workloads), audits the codebase against every skill, and produces a severity-ranked report with `file:line` findings ordered by the cost of being wrong |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Tooling | `uv` | Project init, dependency groups vs extras, the lockfile and `--frozen`, `.python-version` with the latest final Python release, version lookup at the source repos, workspaces, PyTorch/CUDA index configuration, Docker and CI usage, migration from pip/Poetry/Conda |
| Tooling | `project-structure` | src layout, module boundaries that keep provider SDKs at the edge, typed settings with `SecretStr`, structured logging, ruff/mypy/pytest configuration |
| Tooling | `ide-setup` | VS Code `launch.json` and PyCharm run configurations for API, worker, tests and container attach; debugpy path mappings; async and multi-worker debugging pitfalls |
| Tooling | `notebooks` | Kernel setup with uv, the import-from-`src` rule, nbstripout and jupytext, papermill parameterised reports, notebooks in CI, secrets and data hygiene |
| Tooling | `containerization` | Multi-stage Dockerfiles with uv layer caching, non-root hardening, OCR/ML system dependencies, GPU images, model-weight strategies, Compose with remote debugging |
| API | `fastapi` | App factory and lifespan-managed clients, dependency injection, Pydantic v2 models, the blocking-call trap, problem+json errors, streamed uploads, SSE with disconnect handling |
| API | `async-and-background-work` | Inline vs job vs queue, idempotency keys that prevent double-charging, bounded fan-out, cancellation and deadlines, queue selection, worker deployment |
| LLM | `llm-providers` | OpenAI, Anthropic, Gemini, Grok and Mistral — client setup, resolving model IDs instead of hardcoding them, capability matrix, token and cost accounting, error surfaces |
| LLM | `provider-abstraction` | A `Protocol`-based client with normalized messages, usage and errors; adapters, registry, routing and fallback; build-vs-gateway; contract testing |
| LLM | `structured-output` | Native schema-constrained output per provider, schema design models can satisfy, the repair loop, provenance verification, schema versioning |
| LLM | `tool-calling` | Tool surface design, the agent loop and its four termination conditions, recoverable tool errors, provider differences, prompt-injection and confused-deputy defences |
| LLM | `llm-reliability-and-cost` | One retry policy with jitter, rate limiting, prompt caching that actually hits, model tiering, batch APIs, enforced budgets, cost attribution and alerts |
| LLM | `orchestration-frameworks` | When raw SDKs beat a framework; LangChain and LCEL; LangGraph for durable stateful agents with checkpointing and human-in-the-loop; PydanticAI, Instructor, LlamaIndex, Haystack |
| LLM | `dspy` | Signatures, modules and optimizers, writing metrics that mean something, train/dev/test discipline, compiled-artifact versioning, teacher-student cost reduction |
| Quality | `llm-testing-and-evals` | The pyramid for non-deterministic code, fakes and recorded fixtures, labelled evaluation sets, metrics and LLM-as-judge biases, CI gating, canary rollout |
| Solutions | `ocr` | Engine selection per document class, preprocessing that decides accuracy, text-layer detection, OCR-then-LLM with provenance, CER/WER measurement, performance and operations |
| Solutions | `machine-learning` | ML-vs-LLM decision, reproducible training, leakage-free pipelines, registry and serialization, serving and train/serve skew, drift monitoring and retraining gates |
| Solutions | `operations-research` | Recognising an OR problem, CP-SAT vs MILP vs routing, modelling patterns, soft constraints, infeasibility diagnosis, determinism, scaling, safe LLM combination |

Every skill follows the same shape: when to use it and when not to, the method with runnable Python, an anti-pattern table, and a checklist.

---

### `growth-hacking`

Skills and an audit agent for growth practice — strategy and product-market fit, the experiment operating rhythm, the AARRR funnel from acquisition through revenue, and the legal and ethical limits that apply in the EU and Germany.

#### Installation

```bash
/plugin install growth-hacking@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `growth-hacking` | Finds the stage that actually constrains growth, audits the practice and funnel against every skill, and produces a severity-ranked report plus a prioritised experiment backlog — refusing to recommend acquisition spend before retention is established |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Foundations | `growth-fundamentals` | A definition that survives scrutiny, the five pillars, applicability to B2B and established companies, hack versus lever, comparison with adjacent models, and the failure modes |
| Foundations | `growth-strategy` | The first-mover myth, a one-page strategy, positioning as a growth constraint, defensibility, and competitor analysis from public sources |
| Foundations | `growth-loops` | Loop anatomy and the four common types, k-factor and cycle time, saturation and decay, diagnosing a broken loop, the flywheel, and when a funnel is still right |
| Foundations | `customer-research` | Interview technique that avoids false positives, switching forces, behavioural segmentation, evidenced versus proto-personas, and converting research into hypotheses |
| Foundations | `product-market-fit` | Retention curves, the disappointment survey read honestly, riskiest-assumption tests versus MVPs, time to value, and what to do when the evidence says no fit |
| Foundations | `growth-legal-and-ethics` | GDPR/DSGVO bases and consent, email under UWG, B2B cold outreach, influencer disclosure, sweepstakes, price indication and cancellation rules, DSA dark-pattern prohibitions, and a tiered review process |
| Process | `growth-process` | The experiment cycle, weekly cadence and meeting structure, learning over optimising, optimise-before-pivot, guardrails, and the emotional cycle of change |
| Process | `north-star-and-metrics` | Choosing a north star that resists gaming, the KPI tree, AARRR, cohort and retention analysis, CAC/LTV/payback, leading indicators, and benchmark scepticism |
| Process | `starting-and-momentum` | Overcoming procrastination and perfectionism in growth work — the dated action plan, head-start trick, deliberately weak first draft, alternative entry point, "just until" micro-goals, the 60-minute pact, small compounding steps, and when stalling is structural rather than psychological |
| Process | `analytics-and-tracking` | Tool categories and when each is needed, the tracking plan and event taxonomy, identity resolution, server-side versus client-side collection, consent effects on the data, validation and reconciliation |
| Process | `growth-team` | Independent versus embedded models, roles, engineering access as the deciding factor, decision rights, artefacts, ramping, and organisational blockers |
| Process | `experiment-design` | The experiment card and hypothesis format, one primary metric plus guardrails, MDE and sample size, stopping rules, validity threats, and low-traffic alternatives |
| Process | `experiment-prioritization` | ICE, PIE and BRASS with worked examples, score calibration, expected-value ranking, effort estimation, and portfolio balance |
| Process | `idea-generation` | The nineteen channels as a coverage checklist, mining your own data, brainwriting 6-3-5, the Disney method, SCAMPER, waterholes, and converting ideas to testable form |
| Process | `idea-validation` | The validation ladder, landing-page smoke tests, painted doors handled ethically, concierge and Wizard of Oz, no-code, pre-sales, and reading evidence strength honestly |
| Funnel | `acquisition` | Channel portfolio strategy, the probe-to-scale test protocol, cost per retained customer, attribution limits and incrementality, saturation and diversification risk |
| Funnel | `content-and-seo-growth` | Content as a compounding loop, topic selection by business value, formats that earn citations, programmatic and user-generated content, distribution, cohort measurement |
| Funnel | `paid-acquisition` | The lever hierarchy, account structure and learning periods, creative testing at volume, retargeting scepticism, incrementality testing, and consent-compliant tracking |
| Funnel | `social-and-community` | Platform choice by audience, engagement triggers, employee advocacy, owned versus rented community, social listening, and measuring capture rather than followers |
| Funnel | `activation` | Finding the aha moment from cohort data and validating it causally, time to value, landing pages, forms, usability methods, and CTA copy |
| Funnel | `behavioral-psychology` | Persuasion principles applied honestly, the disclosure test, the dark patterns now prohibited in the EU, and testing persuasion with the right guardrails and horizon |
| Funnel | `retention` | Cohort measurement, voluntary versus involuntary churn, habit formation, lifecycle automation with holdouts, honest offboarding, loyalty and expansion |
| Funnel | `referral` | Word of mouth versus sharing versus programmes, incentive design that resists fraud, placement and timing, k-factor, in-product virality, creators and disclosure |
| Funnel | `revenue` | Business model selection, pricing research and value metrics, the freemium conversion problem, expansion and cross-sell, discount discipline, checkout, honest copywriting |

Every skill follows the same shape: when to use it and when not to, the method, an anti-pattern table, and a checklist.

---

### `content-author`

Skills and an authoring agent for readable text in **English and German** — readability measurement with the language-correct index, plain-language levels, the sentence and structure edits that actually raise comprehension, German-specific pitfalls, and a revision workflow.

#### Installation

```bash
/plugin install content-author@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `content-author` | Establishes audience, purpose and language level, drafts or revises against the skills, measures with the language-correct readability index, and reports quoted findings with concrete rewrites — never estimating a score or applying English formulas to German |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Measurement | `readability` | Flesch Reading Ease and the Amstad German adaptation, Flesch-Kincaid, Gunning Fog, SMOG, Dale-Chall, LIX and the Wiener Sachtextformeln — exact formulas, interpretation scales, targets per text type, counting pitfalls, and improving a text versus gaming its score |
| Standards | `plain-language` | Plain English and ISO 24495-1, the German three-level model of Fachsprache / Einfache Sprache / Leichte Sprache with their distinct rule sets, accessibility obligations (BFSG, BITV 2.0, WCAG 2.2, EN 301 549), and choosing and documenting a level |
| Craft | `sentence-craft` | One idea per sentence, active voice and naming the actor, verbs instead of nominalisations, concrete words, cutting filler without cutting meaning, rhythm, keeping connectives, terminology consistency |
| Craft | `text-structure` | Front-loading with the inverted pyramid and BLUF, heading hierarchy for scanning and screen readers, paragraph chunking, lists and tables instead of prose, information order per text type, progressive disclosure, layout |
| Language | `german-writing` | Schachtelsätze and the verb bracket, Nominalstil and Funktionsverbgefüge, passive and impersonal constructions, Behördendeutsch replacements, long compounds, genitive chains, Sie/du, gendering, anglicisms |
| Process | `editing-workflow` | Separating writing from editing, the revision passes in order, self-editing techniques that work, testing with five real readers, style guide and terminology management, CI checks, review roles, writing for translation |

Every skill follows the same shape: when to use it and when not to, the method, an anti-pattern table, and a checklist.

---

### `notion-summarizer`

Skills and an agent for turning long sources — books, courses, documentation sets, reports, article series — into a structured **Notion** summary: a detail page with filled properties, cover and icon, one styled subpage per section, and a flashcard page for spaced-repetition tools. Requires a connected Notion MCP; the instructions are written as explicit steps so smaller models can follow them.

#### Installation

```bash
/plugin install notion-summarizer@messeb
```

#### Agent

| Agent | Description |
| ------- | ------------- |
| `notion-summarizer` | Builds the section inventory, creates the detail page in the target database, reads section by section and writes one styled subpage each, adds the flashcard page, completes summary and notes, verifies by fetching, and can continue or restyle an existing summary |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Input | `source-capture` | Section inventory from the table of contents, read methods for web pages, PDFs, EPUBs and files, verifying that the right content loaded, truncation and oversized sections, working notes, source text as data, copyright limits |
| Structure | `summary-workspace` | Reading the database schema first, filling factual properties and leaving personal ones, cover and native icons, two-column detail page, subpages in source order with no chapter number in the title |
| Content | `section-summary` | What to extract from a section, choosing table, list, steps, callout, toggle or code pattern, the fixed page skeleton, writing and highlighting rules, page size |
| Rendering | `notion-page-styling` | Notion enhanced Markdown for full-width tables, callouts with native icons, colored headings, table of contents, toggles, columns, code and equations, the tab-indentation rule, a page template, restyling existing pages |
| Learning | `flashcard-page` | One copyable code block per section inside toggle headings, RemNote `::` syntax with Anki and Q&A variants, atomic card rules, card types and counts |

Every skill follows the same shape: when to use it and when not to, the method, an anti-pattern table, and a checklist.

### `agentic-coding`

Four unattended agents and the skills behind them for an **AI-native ticket-to-merge loop**: tickets flow from intake through spec, contract-first implementation, skeptical review and merge to Ready for Release, on **Jira**, **GitHub Issues** or **Notion**, with a local git clone as the workspace. The plugin is repo-agnostic: every run reads the repo's `WORKFLOW.md`, `CLAUDE.md`, `AGENTS.md` and `REVIEW.md` and loads the best-practice skills from the other plugins that fit the codebase. Runs as scheduled tasks that hand work to each other via triggers, or by hand. Based on Anthropic's AI-Native SDLC Playbook and its harness-design work for long-running application development.

#### Installation

```bash
/plugin install agentic-coding@messeb
```

#### Agents

| Agent | Description |
| ------- | ------------- |
| `agentic-planner` | Takes intake tickets, writes `intent.md` and `spec.md` under the organization's policy skills with testable requirements, flagged concerns and a risk class, puts the acceptance criteria on the ticket and moves it to the human approval gate |
| `agentic-coder` | Picks an unblocked Todo ticket (or reworks / continues one), negotiates `plan.md` as a contract with a fresh-context reviewer, implements one criterion per commit with a navigator pass, fixes bugs test-first with frozen tests, verifies with a fresh-context verifier, ticks the criteria, opens the PR |
| `agentic-reviewer` | Reproduces the gates, exercises the running app to re-verify every ticked criterion, runs the `REVIEW.md` passes with per-criterion thresholds, requests changes or merges, sets Ready for Release, routes repeated mistakes into `CLAUDE.md` |
| `agentic-janitor` | Daily hygiene: releases stale claims, re-fires lost hand-offs, fixes merged-but-not-released tickets, repairs artifact linkage, posts weekly metrics |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Foundation | `workflow-config` | Precedence `WORKFLOW.md` → repo instruction files → matching best-practice skills → defaults; setup mode that generates `WORKFLOW.md`; the full template |
| Foundation | `ticket-tracker` | One set of operations (list, claim, transition, comment, tick criterion, PR link) implemented for Jira, GitHub Issues and Notion |
| Foundation | `sdlc-artifacts` | The committed artifact chain: `intent.md`, `spec.md`, `plan.md`, `handoff.md`, `REVIEW.md`, `CLAUDE.md`, lessons; templates, source of truth, linkage rule |
| Plan and design | `intent-and-spec` | Intent in the originator's words, spec with numbered testable requirements, real components, acceptance criteria, flagged concerns, risk class |
| Build | `pick-ticket` | Selection with the dependency rule, verified claim, one ticket per run |
| Build | `implement-ticket` | Contract-first `plan.md`, driver/navigator loop, one commit per criterion, refine-or-pivot decision, test-first bug fixes, handoff for long runs, verifier subagent |
| Build | `verify-acceptance` | Every criterion re-verified against the final branch with an evidence table before it is ticked |
| Deploy | `pull-request` | PR conventions and marker, rework replies per comment, hand-off by poll or trigger |
| Deploy | `review-pr` | Reproduce, verify claims, `REVIEW.md` passes (bugs, security, compliance, tests), BLOCKER / SHOULD / NIT, decision rule, merge, `CLAUDE.md` feedback |
| Evaluation | `evaluator-qa` | Generator/evaluator separation, exercising the running app, rubric with hard thresholds, the leniency failure modes, calibration examples, tuning loop |
| Maintain | `closing-the-loop` | Deterministic control bands with tiered responses, findings that re-enter as `intent.md`, tickets and channel mentions triaged into the loop, lessons files |
| Maintain | `workflow-hygiene` | The janitor's checks with the evidence each one needs before acting |
| Maintain | `loop-metrics` | Time to first review, rework rounds, first-pass merge share, plan match rate, lead times, escalations; tuning guidance for the limits |
| Meta | `harness-tuning` | Every component is an assumption about the model; remove one at a time per model, context resets versus compaction, when the evaluator is worth its cost |

Every skill follows the same shape: when to use it, the method, an anti-pattern table, and a checklist. Skills that describe files ship them: `sdlc-artifacts/templates/*.md`, `workflow-config/templates/WORKFLOW.md`, `closing-the-loop/templates/bands.yaml`.

#### Setting up the loop for a repository

The loop needs three things wired together: a local clone the agents can build and test in, a ticket system with the workflow statuses, and a schedule that runs the agents. Set up in this order; each step is verifiable before the next.

##### 1. Install and prepare the repo

```bash
/plugin install agentic-coding@messeb
cd <your-repo>
```

In a Claude Code session in that repo, run `/agentic-coding:workflow-config` in setup mode ("set up the agentic workflow for this repo"). It reads `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` and the manifests, derives what it can (default branch, build, lint and test commands, GitHub project from the remote), asks for what it cannot (tracker, project key, bot user, merge strategy, hand-off mode) and writes `WORKFLOW.md` to the repo root. It then offers to install the rest:

| File | From | Purpose |
| ------ | ------ | --------- |
| `WORKFLOW.md` | `workflow-config/templates/WORKFLOW.md` | tracker, statuses, git rules, gates, limits, hand-off |
| `REVIEW.md` | `sdlc-artifacts/templates/REVIEW.md` | review passes, thresholds, nit cap, calibration |
| `docs/sdlc/` | `sdlc-artifacts/templates/` | home of `intent.md`, `spec.md`, `plan.md`, `handoff.md`, `lessons/` |

Commit all of it. `RUN_CMD` in `WORKFLOW.md` must start the app or service, because the verifier and the reviewer exercise the running application rather than only reading the diff.

##### 2. Prepare the ticket system

Create the statuses exactly as named in `WORKFLOW.md` (defaults: `Inbox`, `Needs Approval`, `Todo`, `In Progress`, `Ready for Review`, `In Review`, `Changes Requested`, `Ready for Release`) and the labels `needs-human` and `no-bot`. Create a dedicated tracker user for `BOT_USER` so every claim and comment is attributable. Dependencies must be structured, not prose: "is blocked by" links in Jira, `Blocked by #N` lines or task-list references in GitHub Issues, a `Blocked by` relation in Notion. Tickets the coder may take need acceptance criteria as a checkbox list; tickets without them go to `Inbox`, where the planner writes `intent.md` and `spec.md` and proposes the criteria.

Which tracker is used is decided by `TRACKER` in `WORKFLOW.md`; the `ticket-tracker` skill maps every operation to the Atlassian MCP, `gh`, or the Notion MCP, so the same agents run against any of the three.

##### 3. Protect the default branch

Branch protection on `DEFAULT_BRANCH` requiring one approving review and green CI is the real safety net. Give the bots their own GitHub identity (machine user or App token with `contents`, `pull_requests`, `issues`), and preferably a second token for the reviewer, otherwise the "1 approving review" rule rejects the bot approving a PR its own identity opened.

##### 4. Schedule the agents

In Cowork, create four scheduled tasks that require the computer with the repo folder connected and have automatic approval turned on (without it, the first `git push` waits for a click nobody gives). Each prompt is one line; the behavior lives in the plugin:

| Task | Prompt | Schedule (fallback) | Fired by |
| ------ | -------- | --------------------- | ---------- |
| `agentic-planner` | `Run the agentic-planner agent from the agentic-coding plugin on <repo path>.` | `CRON_TZ=Europe/Berlin 3 7,13 * * 1-5` | nobody |
| `agentic-coder` | `Run the agentic-coder agent from the agentic-coding plugin on <repo path>. Payload: $ARGUMENTS` | `CRON_TZ=Europe/Berlin 7 6-20/2 * * 1-5` | `agentic-reviewer` (`REWORK <id> <pr>`), `agentic-janitor` (`CONTINUE <id>`) |
| `agentic-reviewer` | `Run the agentic-reviewer agent from the agentic-coding plugin on <repo path>. Payload: $ARGUMENTS` | `CRON_TZ=Europe/Berlin 23 */3 * * *` | `agentic-coder` (`REVIEW <id> <pr>`), `agentic-janitor` |
| `agentic-janitor` | `Run the agentic-janitor agent from the agentic-coding plugin on <repo path>.` | `CRON_TZ=Europe/Berlin 41 6 * * *` | nobody |

Set `HANDOFF = cowork-trigger` in `WORKFLOW.md` so the coder fires the reviewer the moment a PR exists and the reviewer fires the coder for rework; the cron entries are only fallbacks. With `HANDOFF = poll` (Claude Code cron, CI, or any runner calling `claude -p`), the ticket status is the queue and the next scheduled run picks the work up.

##### 5. Dry run

Fire each task once by hand with a test ticket: a small `Todo` ticket with two acceptance criteria for the coder, then let the reviewer take the PR. Check that the ticket moved `Todo → In Progress → Ready for Review → In Review → Ready for Release`, that `docs/sdlc/<id>/plan.md` was committed before the first code commit, that the PR body carries the evidence table and the `agent-workflow: v1` marker, and that the merge SHA landed on the ticket. Then run the janitor once to confirm it reports "nothing to do".

##### 6. What a ticket goes through

```text
Inbox ──planner──► Needs Approval ──human──► Todo ──coder──► In Progress
                                                               │ plan.md, one commit per criterion, verifier
                                                               ▼
Ready for Release ◄──reviewer merges── In Review ◄──reviewer── Ready for Review
        ▲                                 │
        │                                 └── Changes Requested ──coder rework──► Ready for Review
        └── janitor repairs stale states, re-fires lost hand-offs, posts weekly metrics
```

Humans stay at two gates: accepting the spec (`Needs Approval → Todo`) and anything labeled `needs-human`. Everything else is the loop. When a new model lands, `harness-tuning` says how to remove components that are no longer load-bearing, one at a time, against the `loop-metrics` numbers.

---

### `ai-ready-website`

Skills and agents that make a **content website usable by AI agents and answer engines**: one shared, read-only tool core served as MCP, WebMCP and plain HTTP search, clean Markdown per page, `llms.txt` and discovery files that point agents to the fastest access, agent-readable markup, and an AI editorial pipeline whose drafts only a guardrail agent can publish. Reference code (TypeScript), templates and a curl smoke test ship with the skills.

#### Installation

```bash
/plugin install ai-ready-website@messeb
```

#### Agents

| Agent | Description |
| ------- | ------------- |
| `ai-ready-auditor` | Profiles the site, runs the smoke test against production, applies every skill as a lens, sorts scanner and AI-reviewer reports into defects, heuristics, opinions and errors, and reports severity-ranked findings with evidence and offered fixes |
| `ai-ready-builder` | Plans the missing layers in build order, gets one approval for the plan, builds and tests each layer with the skills' reference code, verifies locally and hands over the production smoke-test command |
| `ai-ready-writer` | Drafts one sourced article within a writer profile: research first, every fact from a page opened in the session, attribution, sentence and content checks, hand-over with a claim-to-source list; never publishes |
| `ai-ready-guardrail` | Opens every source, runs the checklist (domain, sources, safety, honesty, format incl. sentence rule, images, commercial elements, build) and alone sets `draft: false` and the quality score on pass |

#### Skills

| Category | Skill | Description |
| ---------- | ------- | ------------- |
| Architecture | `agent-access-architecture` | The access layers, one pure tool core with injected I/O, one manifest as source of truth, build order, which access an agent should pick, read-only scope; ships `references/tool-core.ts` |
| Content access | `llms-txt` | Agent section first, citation policy, topics with counts, Markdown links, full-index section, `charset=utf-8`, build tests; ships a template |
| Content access | `markdown-twins` | `<page>.md` converted from the built HTML, noise removed, links absolute, `text/markdown; charset=utf-8`, alternate links; ships `references/html-to-markdown.ts` |
| Tools | `agent-search-api` | `GET /api/search` with `total`, `partial`, `score`, `400` errors with a next step, and ranking for question-style queries (stopwords per language, inside-word matches, partial fallback); ships `references/search.ts` |
| Tools | `mcp-endpoint` | Stateless Streamable HTTP MCP server, version negotiation, tool errors as results, body limit, CORS, server card, tests; ships `references/mcp-handler.ts` |
| Tools | `webmcp` | Inline manifest, registration before `DOMContentLoaded`, lazy tool code, writable polyfill, late model contexts, declarative form tools without auto-submitting personal data; ships polyfill and registration code |
| Description | `openapi-for-agents` | OpenAPI 3.1 generated from the manifest, full response schemas with `required`, error schema, real examples, contract test |
| Description | `agent-discovery` | MCP server card, ARD with representative queries, RFC 9727 API catalog, WebMCP well-known path, `Agentmap:` in `robots.txt`, link and header wiring; ships templates and `_headers` |
| Description | `agent-docs-page` | Question-headed docs page: quickstart, real response, access choice, curl with copy buttons, errors and limits, accessible tables; ships a page template |
| Markup | `agent-readable-markup` | JSON-LD as one block per node, content density and HTML weight, stripping hydration markers, structure answer engines quote, when to stop chasing a score |
| Browser | `on-device-ai` | Prompt API as progressive enhancement: availability without downloads, tiny loader, session clones, `responseConstraint`, output checked against site data; ships `references/prompt-api.ts` |
| Browser | `inline-script-csp` | Build-time sha256 hashes for executable inline scripts, data scripts skipped, no `unsafe-inline`; ships `references/csp-hashes.ts` |
| Quality | `ai-readiness-validation` | Curl smoke test, local Lighthouse with agentic audits and no public uploads, WebMCP in a real browser, private scanner runs, sorting report findings; ships `scripts/check-ai-ready.sh` |
| Content | `ai-editorial-pipeline` | Writer and guardrail roles, sourcing rules, attribution check, 10–20-word sentence rule with hook sentences, quality score, visible AI authorship, retrospectives; ships `scripts/sentence-check.mjs`, a rule book and a writer profile template |

Every skill follows the same shape: when to use it and when not to, the method, an anti-pattern table, and a checklist. Facts that change quickly (WebMCP API, MCP protocol versions, ARD and server card schemas, Lighthouse audits, Prompt API) are dated in the skill and come with a pointer to the current spec.

---

## Usage with Coding CLI

### Run a skill

Invoke any skill by its name as a slash command inside a Claude Code session:

```text
/general-developer:dry
/general-developer:security
/general-developer:husky
/general-developer:dangerfile
/frontend-developer:vue
/frontend-developer:astro
/frontend-developer:nuxt-ddd
/frontend-developer:performance
/frontend-developer:a11y-testing
/go-developer:cli
/go-developer:http-api
/go-developer:concurrency
/go-developer:testing
/agentic-coding:workflow-config
/agentic-coding:review-pr
/ai-ready-website:llms-txt
/ai-ready-website:mcp-endpoint
```

Claude will execute the skill's instructions against your current working directory.

### Run the audit agent

Each plugin ships an audit agent that checks your codebase against **all its skills at once** and produces a prioritised report:

```text
/general-developer
/frontend-developer
/go-developer
```

The agent will:

1. Detect the project's tech stack and structure
2. Run every relevant skill as an audit lens
3. Output a summary table with `high / medium / low` findings per skill
4. Offer to apply fixes one by one

---

## Contributing

### Setup

```bash
pnpm install
```

Installs dev dependencies and registers the Husky pre-commit hook automatically via the `prepare` script.

### Markdown Linting

All Markdown files are linted with [markdownlint-cli2](https://github.com/DavidAnson/markdownlint-cli2) using the rules defined in `.markdownlint.json`.

```bash
pnpm lint:md        # check for violations
pnpm lint:fix:md    # auto-fix where possible
```

The pre-commit hook runs `pnpm lint:md` automatically on every commit. Fix any remaining issues manually or with `pnpm lint:fix:md` before committing.

VS Code users: install the recommended extensions (`.vscode/extensions.json`) to see lint violations inline and apply fixes on save.

---

## Repository Structure

```text
skills/
├── .claude-plugin/
│   └── marketplace.json              # Marketplace index
└── plugins/
    ├── general-developer/
    │   ├── .claude-plugin/
    │   │   └── plugin.json           # Plugin manifest (registers agents)
    │   ├── agents/
    │   │   └── general-developer.md
    │   └── skills/
    │       ├── dry/SKILL.md
    │       ├── security/
    │       │   ├── SKILL.md              # Rules that always apply, checklist
    │       │   └── references/*.md       # Long material, loaded on demand
    │       └── ...
    └── frontend-developer/
        ├── .claude-plugin/
        │   └── plugin.json
        ├── agents/
        │   └── frontend-developer.md
        └── skills/
            ├── unit-testing/SKILL.md
            ├── vue/SKILL.md
            ├── vite/SKILL.md
            └── ...
```

Skills are discovered automatically from the `skills/` directory. Agents must be explicitly registered in `plugin.json`.
