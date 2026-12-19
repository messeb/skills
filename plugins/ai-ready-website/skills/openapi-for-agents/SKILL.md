---
description: "OpenAPI 3.1 description of a website's public, read-only agent API, generated from the same tool manifest: HTTP search with parameters and a full response schema (required fields, partial flag, score), 400 error schema, Markdown twins, search index, manifest, MCP endpoint and llms.txt as documented paths, operationIds agents can map to tools, examples, servers, and a test that schema and real responses agree. Use when writing or auditing openapi.json for agents, or when agents or reviewers say response schemas are missing or wrong."
---

# OpenAPI for agents

Tool builders and agent frameworks import `openapi.json` to generate tool calls. For that to work, every operation needs a precise response schema, not `type: object`. Generate it from the tool manifest, so parameters, enums and limits match the MCP and WebMCP tools exactly.

## When to use

- The site has an HTTP search or other public endpoints and wants them importable
- A reviewer reports missing or vague response schemas
- The OpenAPI file was written by hand and drifted from the endpoints

Not for: private or authenticated APIs (add security schemes, scopes and rate-limit docs; outside this plugin).

## What to document

| Path | Method | operationId | Response |
| ------ | -------- | ------------- | ---------- |
| `/api/search` | GET | `searchArticles` | `200` search result schema; `400` `{ error }` |
| `/{path}.md` | GET | `getArticleMarkdown` | `200` `text/markdown` |
| `/search-index.json` | GET | `getSearchIndex` | `200` array of index documents |
| `/webmcp.json` | GET | `getToolManifest` | `200` manifest |
| `/api/mcp` | POST | `mcp` | `200` JSON-RPC response; describe that it is MCP Streamable HTTP and link the server card |
| `/llms.txt` | GET | `getLlmsTxt` | `200` `text/plain` |

Rules:

- `openapi: 3.1.0`, `info` with title, version, description (one paragraph: read-only, no key, CORS open, cache), `servers: [{ url: <canonical origin> }]`, `externalDocs` to the docs page.
- Search parameters from the manifest's input schema: `q` (`minLength`), facet (`enum` of real ids), `limit` (`minimum`, `maximum`, `default`).
- Response schema with `required` on every field the server always sends: `query`, `total`, `hits`; per hit `title`, `url` (`format: uri`), `markdownUrl`, `description`, facet, `updated` (`format: date`), `snippet`, `score` (`type: number`, description "relative within one query"). `partial` as optional boolean with a description of when it appears.
- `400` with `{ error: string }` and an example per error case.
- One `example` per response, taken from a real call, so agents see the shape and real values.
- Descriptions say what the agent should do next ("Fetch markdownUrl of the best hit for the full text").
- Serve with `Content-Type: application/json` and open CORS; link it from `llms.txt`, the API catalog (`service-desc`) and the docs page.

## Testing

- Build test: the file parses, validates against the OpenAPI 3.1 schema (for example with `@redocly/cli lint` or `swagger-cli validate`), every path in it is served.
- Contract test: call the real search handler with fixtures and validate the response against the schema in the file (`ajv` with the OpenAPI schema object). This catches the most common drift: a field added in code but not in the schema, or a `required` field that is sometimes missing.
- The facet enum equals the manifest's facet ids.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| `responses: { 200: { description: OK } }` | generated tools cannot read the result | full schema with `required` |
| Hand-written next to the code | drifts within weeks | generate from the manifest |
| Enum missing on the facet | agents invent values and get `400` | `enum` of real ids |
| No error schema | agents treat `400` as a crash | `{ error }` with examples |
| Examples made up | values that cannot occur mislead | examples from real responses |
| MCP endpoint left out | importers do not know it exists | document it and link the server card |

## Checklist

- [ ] OpenAPI 3.1, generated from the manifest
- [ ] Search with parameter limits, facet enum, full response schema incl. `required`, `partial`, `score`
- [ ] `400` error schema with examples
- [ ] Markdown twins, search index, manifest, MCP endpoint, `llms.txt` documented
- [ ] Real examples; descriptions name the next step
- [ ] Linted; contract test validates real responses against the schema
- [ ] Linked from `llms.txt`, API catalog and docs page; CORS open
