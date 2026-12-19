---
description: "WebMCP for a website: registering read-only tools with the browser's model context (imperative API with document.modelContext, fallback and polyfill), inline manifest so tools exist by DOMContentLoaded, lazy-loaded tool code, re-registering with a model context that appears later, declarative form tools (toolname, tooldescription, toolparamdescription, toolautosubmit) without auto-submitting for the person, the /.well-known/webmcp manifest, Lighthouse agentic-browsing audits, and testing in Chrome. Use when adding or debugging WebMCP tools, annotating forms for browser agents, or when a scanner or Lighthouse reports missing or invalid WebMCP tools."
---

# WebMCP

WebMCP lets a page offer tools to an AI agent running in the browser: instead of reading pixels and clicking, the agent calls `search_articles({ query })` and gets JSON. Tools are registered by the page's own JavaScript (imperative) or declared on forms with attributes (declarative). For a content site, register the same read-only tools as the MCP endpoint, from the same manifest.

## When to use

- Browser agents should search and read the site on the open page
- Forms (search, contact, newsletter) should be usable by agents without guessing fields
- Lighthouse's agentic-browsing audits or a WebMCP scanner report problems

Not for: tools that act for the person without their review (purchases, sending messages). Those stay forms the person submits.

## Facts that change

WebMCP is an incubating standard (W3C Web Machine Learning community group, github.com/webmachinelearning/webmcp) and Chrome's implementation changes between releases. At the time of writing (late 2026): the model context lives on `document.modelContext`; `navigator.modelContext` was removed in Chrome 152 and is only worth reading as a fallback; native support is behind `--enable-features=WebMCP` or an origin trial; Lighthouse audits tool count (limit 40), form annotations and the ARD manifest. Check the explainer, the Chrome docs and the Lighthouse audit docs before relying on any of these.

## Imperative tools

1. **Put the manifest into the page** as `<script type="application/json" id="webmcp-manifest">`. No extra request, so tools can be registered as soon as the module runs, before `DOMContentLoaded`. Escape `<` as `<` in the JSON. About 1 KB per page for three tools.
2. **Register immediately** in a small module script: for each tool, `registerTool({ name, description, inputSchema, annotations, execute })`. Agents and audits look for tools at or shortly after load; registering after a user action or on `idle` means they find none.
3. **Load the tool code lazily**: `execute` does `await import('./webmcp-client')` on the first call. The loader every visitor pays stays under about 2.5 KB gzip; the search index loads only when a tool runs.
4. **Pick the model context**: `document.modelContext` first, then `navigator.modelContext`. Without either, install a small polyfill on `document.modelContext` as a plain writable property, so agent extensions, test harnesses and scanners find the tools and a later native implementation can replace it. Never define it non-writable or with a getter that blocks replacement.
5. **Re-register with a context that appears later** (an extension injects one after load): run the registration again at `load`, after 3 s and after 10 s, skipping contexts already served (track them in a `WeakSet`).
6. **Catch per tool**: a registration that throws (name already taken) must not stop the others. `execute` catches everything and returns `{ content: [{ type: 'text', text }], isError: true }`.
7. **Use the shared tool core**: `execute` calls `runTool` with `fetch`-based `loadIndex` and `loadText`, origins `[location.origin, canonical origin]`, base `location.href`, and the call's abort signal.

Reference code: [`references/polyfill.ts`](references/polyfill.ts) (model context polyfill and declarative form tools for the polyfill) and [`references/register.ts`](references/register.ts) (the page module).

## Declarative form tools

Annotate forms that already exist:

```html
<form action="/search" toolname="open_search_results"
      tooldescription="Opens the site search results for a query in this tab.">
  <input name="q" required toolparamdescription="Search words, e.g. limescale or descale kettle">
</form>
```

- `toolname`: snake_case verb plus noun, unique per page.
- `tooldescription`: what happens, in one sentence, including that the person sees the result.
- `toolparamdescription` on every named field (Lighthouse checks that each field is named and described). A label works as fallback, an explicit description is better.
- `toolautosubmit` only for harmless navigation like search. Never on contact, signup, checkout or anything that sends personal data: the agent fills the form, the person submits it. Keep CAPTCHAs and server-side validation as they are.
- Draft versions of the spec and some scanners also read `toolaction="submit"` (the agent invokes the tool by submitting the form). Check whether your target browsers and validators use it before you add it.
- Honeypot fields get a description saying "leave empty" so agents do not fill them.
- If a component library renders the form and drops unknown attributes, add them in a post-build HTML step on the one known form; do not fork the component.
- In browsers without native support, the polyfill turns these forms into tools as well (`formTools()`), filling fields and focusing the form.

## Static manifest

Serve the manifest at `/webmcp.json` and at `/.well-known/webmcp` (as `application/json`; an extensionless static file usually needs a server rule to get that type), with open CORS. It doubles as a description for agents outside the browser: tool definitions, facets, data file URLs. List it in ARD (`ai-ready-website:agent-discovery`).

## Testing

- Unit: manifest built from content texts; polyfill register, duplicate name error, unregister via abort signal, `getTools` without `execute`, `executeTool`; form tools derive schemas from fields.
- End-to-end (Playwright): after `DOMContentLoaded`, `await document.modelContext.getTools()` lists the tools; calling `search_articles` returns hits; the search form tool fills the field.
- Real browser: start Chrome with `--enable-features=WebMCP`, open the page, run `await document.modelContext.getTools()` in the console.
- Lighthouse agentic-browsing category (see `ai-ready-website:ai-readiness-validation`).

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Registering on idle or after interaction | audits and agents see no tools | register when the module runs |
| Fetching the manifest before registering | tools appear late, extra request | inline JSON manifest |
| Shipping the search index with the loader | every visitor pays for agent features | lazy import on first call |
| Polyfill as non-writable property | blocks native or extension contexts | writable, configurable data property |
| Only `navigator.modelContext` | removed in current Chrome | `document.modelContext` first |
| `toolautosubmit` on contact forms | agent sends personal messages unreviewed | person submits |
| Fields without descriptions | agents guess; audit fails | `toolparamdescription` on every field |
| Separate tool logic in the browser | results differ from MCP and HTTP | shared tool core |
| Forty tools | clients and audits cap the count; agents pick wrong | three read tools plus annotated forms |

## Checklist

- [ ] Inline manifest; tools registered as soon as the module runs
- [ ] Tool code and data lazy-loaded; loader small
- [ ] `document.modelContext` first, fallback read, writable polyfill otherwise
- [ ] Re-registration at load, 3 s and 10 s for late contexts
- [ ] Errors returned as `isError` results; one failing registration does not stop others
- [ ] Forms annotated; every field described; no auto-submit on personal data
- [ ] `/webmcp.json` and `/.well-known/webmcp` served as JSON with CORS
- [ ] Unit, end-to-end and real-browser checks; Lighthouse agentic audits pass
