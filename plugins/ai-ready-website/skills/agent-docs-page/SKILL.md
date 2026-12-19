---
description: "A documentation page for people and agents that explains a website's agent access: question-style sections, a four-step quickstart, a real response example, which access to choose (MCP, HTTP search plus Markdown, WebMCP, index, HTML), copyable curl examples with copy buttons, an errors and limits table, discovery files and usage terms, plus accessible tables that stack on phones. Use when writing or reviewing an API or developer page for agents, or when reviewers say the docs lack a quickstart, examples, fallbacks or error cases."
---

# Agent docs page

The docs page is read by two audiences: a developer wiring an agent, and the agent itself when it fetches the page. Both need the same things in the same order: the fastest working call, what comes back, what to do when it fails.

## When to use

- The site offers MCP, HTTP search or WebMCP and has no page explaining them
- A reviewer (often another AI asked to compare sites) reports missing quickstart, examples, fallback strategy or error cases

Not for: reference docs of a large API (generate those from OpenAPI) or marketing pages.

## Structure

Headings as questions, because agents and answer engines match questions to headings. Template: [`templates/agent-docs.md`](templates/agent-docs.md).

1. **How does an agent use the site fastest?** Four numbered steps (search, pick, read Markdown, cite) and a small facts table: base URL, auth (none), formats, CORS, cache, language.
2. **What can agents retrieve?** Table of tools: name, input, returns.
3. **What does a search response look like?** One real JSON response, shortened to two hits, with `score` and `partial` explained in one sentence each.
4. **How do I search without MCP?** `curl` for the HTTP search and for a Markdown twin.
5. **How do I connect an MCP client?** Endpoint, transport, a multi-line `curl` for `tools/call`, and how to add it as a custom connector.
6. **How does WebMCP work in the browser?** Tools on every page, the forms that are annotated, that the person always submits forms with personal data.
7. **Which access should an agent choose?** Table: situation, access, why.
8. **Which errors and limits exist?** Table with columns case, MCP, HTTP (status and message), plus limits: response size, rate ("please send requests one after another"), cache time, minimum query length, maximum hits.
9. **Which files describe the interfaces?** `llms.txt`, OpenAPI, server card, ARD, API catalog, WebMCP manifest, search index.
10. **What applies to usage?** Terms in plain words: allowed use, citation with URL, no bulk mirroring if that is the policy, contact.

## Presentation

- **Real values only.** Run every example against production before publishing; a docs example that fails costs more trust than none.
- **Code blocks** with a copy button that copies `innerText` of the `pre`, shows a "copied" state for about two seconds and has an accessible label. Load the script only on pages that contain code. Button labels come from content files.
- **Tables** with `th scope="col"` headers, `th scope="row"` for the first column, a caption or `aria-label`, wrapped in a scroll container (`role="region"`, `tabindex="0"`, label) so wide tables scroll instead of overflowing. On phones, stack rows into cards with `td[data-label]::before { content: attr(data-label) }`.
- **Inline code** in tables does not wrap (`white-space: nowrap`), so URLs and parameter names stay readable.
- If the page is Markdown processed without plugins, write tables as HTML with the site's table classes; Markdown pipe tables cannot carry `scope`, labels or `data-label`.
- Link the page from `llms.txt` (first link in the agent section), the footer, the API catalog (`service-doc`) and OpenAPI (`externalDocs`).

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Starts with the protocol spec | readers leave before the first working call | quickstart first |
| Placeholder examples (`<your-query>`) | cannot be copied and run | real query with real response |
| No error section | agents treat every non-200 as fatal | errors and limits table |
| No access recommendation | agents scrape HTML although an API exists | "which access" table |
| Wide tables that overflow on phones | unreadable | scroll container plus stacked rows |
| Copy script on every page | weight for nothing | only where code blocks exist |

## Checklist

- [ ] Question headings in the order above
- [ ] Quickstart with four steps and a facts table
- [ ] Real response example; `score` and `partial` explained
- [ ] `curl` for HTTP search, Markdown twin and MCP, verified against production
- [ ] Access choice table; errors and limits table
- [ ] Discovery files and usage terms listed
- [ ] Copy buttons with labels from content; accessible, stacking tables
- [ ] Linked from `llms.txt`, footer, API catalog and OpenAPI
