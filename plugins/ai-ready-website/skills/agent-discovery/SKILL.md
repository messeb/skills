---
description: "Discovery files that let agents, registries and scanners find a site's agent access without reading docs: MCP server card (/.well-known/mcp.json), Agentic Resource Discovery manifest (/.well-known/ard.json with representativeQueries), RFC 9727 API catalog (/.well-known/api-catalog as application/linkset+json), the WebMCP well-known path, robots.txt lines (Agentmap, no block on /api/, AI crawler policy), link rel and Link headers, content types with charset and open CORS. Use when wiring up or auditing how agents discover MCP, WebMCP, OpenAPI and search endpoints, or when a scanner reports missing discovery files."
---

# Agent discovery

Agents and registries look for well-known files before they read any documentation. Each file is small and generated from the same manifest as the tools, so it never lists a tool the server does not have.

## When to use

- After the MCP endpoint, HTTP search or WebMCP exist and need to be found
- A scanner reports a missing server card, ARD file or API catalog
- Reviewing `robots.txt` and headers on a site that offers agent access

Not for: search-engine crawl policy in depth (see `seo:crawl-control`).

## Facts that change

The MCP server card and ARD are young specifications. At the time of writing (late 2026): server card schema `https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json`; ARD `specVersion` `1.0` (agenticresourcediscovery.org), advertised with an `Agentmap:` line in `robots.txt` and `<link rel="ard">`; Lighthouse's agentic audit expects 2 to 5 `representativeQueries` per ARD entry. RFC 9727 (API catalog) is stable. Check each spec before shipping and prefer the current schema URLs.

## The files

| Path | Content type | Content | Template |
| ------ | -------------- | --------- | ---------- |
| `/.well-known/mcp.json` | `application/json` | MCP server card: endpoint, transport, auth none, tools | [`templates/mcp.json`](templates/mcp.json) |
| `/.well-known/ard.json` | `application/json` | ARD catalogue: one entry each for WebMCP manifest, MCP card, search index | [`templates/ard.json`](templates/ard.json) |
| `/.well-known/api-catalog` | `application/linkset+json` | RFC 9727 linkset: OpenAPI, docs page, status | [`templates/api-catalog.json`](templates/api-catalog.json) |
| `/.well-known/webmcp` | `application/json` | the WebMCP manifest (same as `/webmcp.json`) | see `ai-ready-website:webmcp` |
| `/openapi.json` | `application/json` | OpenAPI 3.1 | see `ai-ready-website:openapi-for-agents` |
| `/robots.txt` | `text/plain; charset=utf-8` | `Sitemap:` and `Agentmap:` lines | [`templates/robots-additions.txt`](templates/robots-additions.txt) |

Headers for all of them: [`templates/_headers`](templates/_headers) (Cloudflare and Netlify syntax; translate for other hosts).

Extensionless well-known paths (`api-catalog`, `webmcp`) usually cannot get the right content type from a static host. Serve them from the worker or function that already runs the MCP endpoint, reading a `.json` build artifact.

## ARD entries

- Identifier anchored to the host: `urn:air:<host>:site:webmcp`.
- `displayName` and `description` say what an agent gets, in the site's language.
- `type`: `application/webmcp+json`, `application/mcp-server-card+json`, `application/json` for the index (ARD allows custom `application/*` types).
- `url` to the file, never inline `data`, so ARD and the file cannot disagree.
- `representativeQueries`: two to five real questions the entry answers, verified to return hits.
- `capabilities`: the tool names.
- `host.documentationUrl`: the docs page or `llms.txt`.

## Links and headers in pages

- `<link rel="ard" href="/.well-known/ard.json">` on every page.
- `<link rel="alternate" type="text/markdown" href="<page>.md">` on content pages.
- Home page response header: `Link: </.well-known/api-catalog>; rel="api-catalog"`.
- Optionally `<link rel="service-desc" type="application/openapi+json" href="/openapi.json">`.

## robots.txt

- Keep `/api/` crawlable for agents: a `Disallow: /api/` hides the endpoints from the agents you built them for. Use `X-Robots-Tag: noindex` on API responses to keep them out of search results instead.
- Add `Agentmap: https://www.example.com/.well-known/ard.json` next to `Sitemap:`.
- Decide the AI-crawler policy explicitly (training crawlers versus answer-engine fetchers) and repeat excluded paths in every user-agent group, because a crawler follows only its most specific group. Details: `seo:crawl-control`.

## Tests

Build or integration test that, for each file: it exists, parses, has the expected content type and CORS header, every URL in it is absolute on the site's origin and resolves, tool names equal the manifest's, ARD has 2 to 5 queries per entry, `robots.txt` has `Agentmap:` and does not disallow `/api/`.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Hand-written server card | lists tools the server no longer has | generate from the manifest |
| `Disallow: /api/` | agents obey and never call the API | allow; `noindex` header on responses |
| Well-known file served as `application/octet-stream` | clients refuse or misparse it | serve from the worker with the right type |
| ARD with inline `data` copies | copies drift from the real files | `url` to the generated file |
| Marketing slogans as representative queries | audits and registries test them; they return nothing | real questions with hits |
| No CORS on discovery files | browser-based agents cannot read them | `Access-Control-Allow-Origin: *` |

## Checklist

- [ ] Server card, ARD, API catalog, WebMCP well-known path and OpenAPI generated from the manifest
- [ ] Correct content types incl. `application/linkset+json`; open CORS
- [ ] ARD entries with host-anchored identifiers, file URLs, 2 to 5 real queries
- [ ] `<link rel="ard">`, Markdown alternate links, `Link: rel="api-catalog"` on the home page
- [ ] `robots.txt`: `Sitemap:`, `Agentmap:`, `/api/` not blocked, explicit AI-crawler policy
- [ ] Test covers existence, types, CORS, URLs, tool names
