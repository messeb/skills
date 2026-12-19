---
title: Interfaces for AI agents
description: How AI agents search and read Example Guides over HTTP, MCP and WebMCP, with examples, errors and limits.
---

<!-- Template. Replace example.com, tool names and the response with real values from production. -->

## How does an AI agent use Example Guides fastest?

1. Search: `GET https://www.example.com/api/search?q=limescale`
2. Pick the hit with the best `score`.
3. Read the full text at its `markdownUrl`.
4. Cite the guide with its title and `url`.

<div class="table table--scroll">
  <div class="table__scroller" role="region" aria-label="Facts about the interfaces" tabindex="0">
    <table>
      <tbody>
        <tr><th scope="row">Base URL</th><td data-label="Value"><code>https://www.example.com</code></td></tr>
        <tr><th scope="row">Authentication</th><td data-label="Value">none</td></tr>
        <tr><th scope="row">Formats</th><td data-label="Value">JSON, Markdown</td></tr>
        <tr><th scope="row">CORS</th><td data-label="Value">open for every origin</td></tr>
        <tr><th scope="row">Language of the content</th><td data-label="Value">English</td></tr>
      </tbody>
    </table>
  </div>
</div>

## What can AI agents retrieve?

<div class="table table--scroll">
  <div class="table__scroller" role="region" aria-label="Tools" tabindex="0">
    <table>
      <thead><tr><th scope="col">Tool</th><th scope="col">Input</th><th scope="col">Returns</th></tr></thead>
      <tbody>
        <tr><th scope="row"><code>search_articles</code></th><td data-label="Input"><code>query</code>, <code>category</code>, <code>limit</code></td><td data-label="Returns">hits with URL, Markdown URL, snippet, score</td></tr>
        <tr><th scope="row"><code>get_article</code></th><td data-label="Input"><code>url</code></td><td data-label="Returns">metadata and full text as Markdown</td></tr>
        <tr><th scope="row"><code>list_categories</code></th><td data-label="Input">none</td><td data-label="Returns">id, title, description, URL per topic</td></tr>
      </tbody>
    </table>
  </div>
</div>

## What does a search response look like?

```json
{
  "query": "limescale",
  "total": 7,
  "hits": [
    {
      "title": "Remove limescale in the bathroom",
      "url": "https://www.example.com/household/limescale-bathroom",
      "markdownUrl": "https://www.example.com/household/limescale-bathroom.md",
      "description": "Which acids work on which surfaces, and what they damage.",
      "category": "household",
      "updated": "2026-12-01",
      "snippet": "… citric acid dissolves limescale on tiles and taps, but it attacks natural stone …",
      "score": 12.75
    }
  ]
}
```

`score` ranks hits within one query and cannot be compared across queries. `partial: true` appears when no guide contains every search word and the hits match most of them.

## How do I search without MCP?

```bash
curl 'https://www.example.com/api/search?q=limescale&limit=3'
curl https://www.example.com/household/limescale-bathroom.md
```

## How do I connect an MCP client?

```bash
curl https://www.example.com/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"search_articles","arguments":{"query":"limescale"}}}'
```

Add `https://www.example.com/api/mcp` as a custom connector. Transport: Streamable HTTP, stateless, no login.

## How does WebMCP work in the browser?

Every page registers the same three tools for browser agents. The search form is annotated as a tool; the contact form is too, but the person always sends it.

## Which access should an agent choose?

<!-- Table: MCP connector → MCP; can fetch URLs → HTTP search + Markdown; in the browser → WebMCP; needs everything → search index; nothing else → HTML. -->

## Which errors and limits exist?

<!-- Table with columns Case / MCP / HTTP: query too short, unknown category, unknown article, server error. Then limits: response size, one request after another, 5 minutes cache, 2 characters minimum, 20 hits maximum. -->

## Which files describe the interfaces?

- [llms.txt](https://www.example.com/llms.txt)
- [OpenAPI](https://www.example.com/openapi.json)
- [MCP server card](https://www.example.com/.well-known/mcp.json)
- [Agentic Resource Discovery](https://www.example.com/.well-known/ard.json)
- [API catalog](https://www.example.com/.well-known/api-catalog)
- [WebMCP manifest](https://www.example.com/webmcp.json)
- [Search index](https://www.example.com/search-index.json)

## What applies to usage?

<!-- Allowed use, citation with URL, policy on bulk copies, contact. -->
