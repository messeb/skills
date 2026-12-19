---
description: "A public, read-only MCP server for a website: stateless Streamable HTTP on one POST endpoint (initialize, ping, tools/list, tools/call, notifications 202), protocol version negotiation, JSON-RPC errors versus tool errors, body size limit, CORS, caching headers, server card at /.well-known/mcp.json, running on an edge worker or serverless function, and tests with curl and unit fixtures. Use when exposing a site's search and content to MCP clients, or when reviewing an existing endpoint for protocol, security or caching mistakes."
---

# MCP endpoint

A public MCP endpoint lets any MCP client (desktop assistants, IDE agents, agent frameworks) search and read the site as a connector. For read-only public content it should be stateless: one POST in, one JSON response out, no sessions, no event stream. That runs on any edge worker or serverless function and scales like a static file.

## When to use

- The site has a tool core (see `ai-ready-website:agent-access-architecture`) and wants MCP clients to use it
- Reviewing an endpoint that keeps sessions, streams without need, or throws on tool errors

Not for: MCP servers that act on user accounts (needs OAuth 2.1 per the MCP authorization spec), or local stdio servers.

## Facts that change

MCP protocol versions, the server card schema and client behaviour move quickly. The values below were current at the time of writing (late 2026): protocol versions `2025-11-25`, `2025-06-18`, `2025-03-26`; server card schema `https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json`. Check modelcontextprotocol.io for the current specification and keep the newest version first in your list.

## Protocol surface

| Request | Response |
| --------- | ---------- |
| `POST` with JSON-RPC request | `200`, `Content-Type: application/json`, one JSON-RPC response |
| `POST` with a notification (no `id`) or a client response | `202 Accepted`, empty body |
| `POST` with a batch (array) | `400`, JSON-RPC error `-32600` (batches were removed from the spec) |
| `POST` with invalid JSON | `400`, `-32700` |
| `POST` with an unsupported `MCP-Protocol-Version` header | `400` |
| `POST` with a body over the limit (64 KB is plenty) | `413` |
| `GET` | `405` with `Allow: POST, OPTIONS` (no server-sent events in a stateless server) |
| `OPTIONS` | `204` with CORS headers |

Methods:

- `initialize`: answer with the negotiated `protocolVersion` (the requested one if supported, else your newest), `capabilities: { tools: { listChanged: false } }`, `serverInfo { name, title, version }` and `instructions` (one paragraph: what the site is and how to use the tools).
- `ping`: `{}`.
- `tools/list`: the tools from the manifest, unchanged.
- `tools/call`: unknown tool name or missing `params.name` is a JSON-RPC error `-32602`. Everything else goes to `runTool`, whose result (also when `isError: true`) is the JSON-RPC `result`. Tool problems are results, not protocol errors: the model sees them and can retry.
- anything else: `-32601`.

A pure handler is in [`references/mcp-handler.ts`](references/mcp-handler.ts). The host (worker, function) parses the body, checks size and headers, and passes `deps` with its own file reader.

## Headers

- `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Headers: content-type, mcp-protocol-version, mcp-session-id`, `Access-Control-Allow-Methods: POST, OPTIONS`. Public read-only data, so open CORS is safe and browser-based clients work.
- `Cache-Control: no-store` on MCP responses (POST bodies differ; caches would mix them).
- `X-Robots-Tag: noindex` on the endpoint.
- Never set `Mcp-Session-Id`: a stateless server has no sessions, and clients then do not send one.

## Server card

`/.well-known/mcp.json` describes the server for discovery: `$schema`, `version`, `protocolVersion`, `serverInfo`, `description`, `documentationUrl` (the docs page or `llms.txt`), `iconUrl`, `transport { type: "streamable-http", endpoint }`, `capabilities`, `authentication { required: false, schemes: [] }`, and `tools` (from the manifest). Build it from the manifest at build time and serve it as `application/json` with open CORS. Template: `ai-ready-website:agent-discovery` ships [`templates/mcp.json`](../agent-discovery/templates/mcp.json).

## Operations

- Load the search index once per isolate or instance and keep it in memory; it changes only with a deploy.
- Rate limits: rely on the platform's (edge rate limiting, WAF rule on the path) rather than code. Document "please send requests one after another" on the docs page.
- Log failures with the method name, never with request bodies (queries can contain personal data people typed).
- Return `500` with a JSON-RPC error and no stack trace when the host fails.

## Testing

Unit tests on the pure handler: initialize with a known and an unknown version, tools/list equals the manifest, tools/call success, tool error as `isError` result, unknown tool `-32602`, unknown method `-32601`, notification `202`, batch `400`.

Smoke test against a running server:

```bash
curl -s https://www.example.com/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_articles","arguments":{"query":"limescale"}}}'
```

Then connect a real client (the MCP Inspector, or a desktop assistant's custom connector) and run each tool once.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Sessions and SSE for read-only lookups | state per client, sticky routing, more failure modes | stateless POST, one JSON response |
| Tool failure as JSON-RPC error | clients show a protocol error; the model cannot recover | `isError: true` result with a next step |
| Unbounded body size | memory abuse on the edge | refuse over 64 KB with `413` |
| Accepting any protocol version silently | client and server disagree on message shapes | negotiate; `400` on an unsupported header |
| `Cache-Control: public` on POST responses | intermediaries may mix answers | `no-store` |
| Tool list hand-written in the server | drifts from WebMCP and OpenAPI | `tools/list` returns the manifest |
| Logging request bodies | stores what people typed | log method and status only |

## Checklist

- [ ] Single POST endpoint, stateless, JSON responses
- [ ] initialize, ping, tools/list, tools/call; notifications `202`; GET `405`
- [ ] Version negotiation with newest first; unsupported header `400`
- [ ] Tool problems are `isError` results; protocol problems are JSON-RPC errors
- [ ] Body limit, open CORS, `no-store`, `noindex`
- [ ] `tools/list` and the server card derive from the manifest
- [ ] Unit tests for every branch; curl smoke test; one real client tried
