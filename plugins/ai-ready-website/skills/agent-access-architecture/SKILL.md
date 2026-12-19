---
description: "Architecture for giving AI agents read access to a content website: the access layers (llms.txt, Markdown twins, HTTP search, MCP endpoint, WebMCP, discovery files), one shared read-only tool core behind all of them, a single manifest as source of truth, the order to build them in, which access an agent should pick, and what stays out of scope (write tools, logins, personal data). Use when planning or reviewing how agents read a site, before building any single layer, or when layers disagree with each other."
---

# Agent access architecture

An AI-ready website lets an agent answer a question from the site's content in as few requests as possible, with text it can quote and a URL it can cite. Every access path returns the same content in the same shape, because they all run one tool core and read one manifest.

## When to use

- Planning agent access for a blog, docs site, magazine, knowledge base or shop catalogue
- Reviewing an existing setup where MCP, WebMCP, search API and `llms.txt` were added one by one and now disagree
- Deciding which layer to build first with limited time

Not for: authenticated apps where agents act on a user's account (that needs OAuth, consent and write tools, outside this plugin), or pure SEO work (see `seo:geo-content`, `seo:crawl-control`).

## The layers

| Layer | URL (convention) | Who uses it | Skill |
| ------- | ------------------ | ------------- | ------- |
| Site map for models | `/llms.txt` | any agent that fetches URLs, crawlers | `ai-ready-website:llms-txt` |
| Clean text per page | `<page>.md` | agents that fetch a page to quote it | `ai-ready-website:markdown-twins` |
| HTTP search | `GET /api/search?q=` | agents that can fetch but cannot add a connector | `ai-ready-website:agent-search-api` |
| MCP endpoint | `POST /api/mcp` | MCP clients (desktop apps, IDEs, agent frameworks) | `ai-ready-website:mcp-endpoint` |
| WebMCP tools | in the page | browser agents on the open page | `ai-ready-website:webmcp` |
| Descriptions | `/openapi.json`, `/.well-known/*`, `robots.txt` | tool builders, scanners, registries | `ai-ready-website:openapi-for-agents`, `ai-ready-website:agent-discovery` |
| Human-readable docs | e.g. `/api` or `/developers` | people wiring an agent, and agents reading docs | `ai-ready-website:agent-docs-page` |
| Page markup | every HTML page | crawlers, answer engines, scanners | `ai-ready-website:agent-readable-markup` |

## One tool core

Define a small set of read-only tools once and serve them everywhere. A content site rarely needs more than three:

| Tool | Input | Returns |
| ------ | ------- | --------- |
| `search_<items>` | `query` (min length), optional facet such as `category` (enum), `limit` (clamped) | `query`, `total`, `partial?`, `hits[]` with title, page URL, Markdown URL, description, facet, date, snippet, `score` |
| `get_<item>` | `url` (path or absolute URL of a listed item) | metadata plus the full text as Markdown |
| `list_<facets>` | none | id, title, description, URL of every facet value |

Rules for the core, with the reason:

- **Pure function with injected I/O.** `runTool(name, input, deps)` gets `loadIndex()` and `loadText(path)` from its host. The browser passes `fetch`, the server passes its asset store, tests pass fixtures. One implementation, so the paths cannot drift.
- **Never throws.** Every problem becomes a result with `isError: true` and a sentence that tells the agent what to do next ("Unknown category: x. Use an id from list_categories."). An exception ends the agent's turn; a readable error lets it recover.
- **MCP result shape everywhere.** `content: [{ type: 'text', text: JSON }]` plus `structuredContent`. The HTTP search returns `structuredContent` as its body.
- **Read only static, public data.** The search index and the Markdown twins the build already writes. No database, no secrets, no personal data, so the endpoints can be open (CORS `*`, no auth) without risk.
- **Only listed items.** `get_<item>` accepts a URL only if it is in the index and on the site's own origins. This stops the tool from being a fetch proxy.
- **One manifest.** Tool names, descriptions, input schemas (with `readOnlyHint: true`), facet values and resource URLs are built once (for example `/webmcp.json`). WebMCP, MCP `tools/list`, the MCP server card, OpenAPI and ARD all derive from it.

A typed starting point is in [`references/tool-core.ts`](references/tool-core.ts).

## Texts live in content, not code

Tool descriptions, parameter descriptions, ARD display names and docs-page text are content. Keep them in the site's content or settings files and validate them with the same schema as other copy. Code holds names, paths and limits only. Then an editor can improve a description without touching code, and translations stay possible.

## Build order

Each step is useful on its own, so stop wherever the budget ends:

1. Search index at build time (`/search-index.json`: url, title, description, facet, tags, body text, date). Most sites already have one for on-site search.
2. Markdown twins written by the build from the final HTML.
3. `llms.txt`, agent section first.
4. Tool core plus manifest, with unit tests.
5. HTTP search (`GET`), the cheapest agent access to operate.
6. MCP endpoint (stateless Streamable HTTP).
7. WebMCP registration in the page plus declarative attributes on existing forms.
8. Discovery: MCP server card, OpenAPI, API catalog, ARD, `robots.txt` line, `<link>` and `Link` headers.
9. Docs page for people and agents.
10. Markup pass (JSON-LD per node, HTML weight), then validation.

## Which access should an agent pick

State this order on the docs page and in `llms.txt`, so agents do not scrape HTML:

| Situation | Best access |
| ----------- | ------------- |
| MCP connector available | MCP endpoint |
| Can fetch URLs only | HTTP search, then the Markdown twin of the hit |
| Runs in the browser on the page | WebMCP tools |
| Needs everything at once | search index JSON |
| None of the above | HTML page (always works, most tokens) |

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Separate search logic for MCP, WebMCP and the HTTP API | results differ by path; fixes land in one place only | one `runTool` used by every host |
| Tool throws on bad input | the agent sees a transport error and gives up | `isError` result with a next step |
| `get_page` fetches any URL | open proxy, SSRF, quota abuse | accept only indexed paths on own origins |
| Write tools on a public endpoint "for later" | needs auth, consent, abuse handling | read only; write flows go through forms the person submits |
| Tool descriptions hard-coded in components | copy changes need a deploy by a developer; translations impossible | descriptions in content files, validated |
| Twenty fine-grained tools | agents pick the wrong one; Lighthouse and clients cap tool counts | three tools that cover search, read, browse |
| Results without URLs | the agent cannot cite | absolute page URL and Markdown URL in every hit |

## Checklist

- [ ] One tool core, pure, unit-tested, used by every host
- [ ] Tools are read-only and say so (`readOnlyHint: true`)
- [ ] Errors are results with a next step, never exceptions
- [ ] `get_<item>` refuses URLs outside the index and the site's origins
- [ ] One manifest; MCP, WebMCP, OpenAPI, ARD and server card derive from it
- [ ] Every hit has an absolute page URL, a Markdown URL and a score
- [ ] Descriptions live in content files
- [ ] Access priority is written down for agents
- [ ] No personal data, secrets or authenticated content behind any tool
