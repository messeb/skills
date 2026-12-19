---
description: "Authoring /llms.txt for a content website so agents find the fastest access first: section order (agents first, citation rules, topics with counts, items, full index), UTF-8 charset header, absolute links, generated from the same data as the site, size limits, and tests. Use when creating, restructuring or debugging llms.txt, when umlauts or other non-ASCII characters show up broken, or when agents report API hints too late in the file."
---

# llms.txt

`/llms.txt` is a Markdown file at the site root that tells a language model what the site is and where to look. An agent often reads only the first screen of it, so the order decides whether it uses the API or scrapes HTML.

## When to use

- A site has no `llms.txt`, or one that lists pages but no agent access
- Agents or reviewers report broken characters (`Ã¼` for `ü`) or that API hints come too late
- The site added MCP, an HTTP search or Markdown twins and `llms.txt` does not mention them

Not for: crawl permissions (that is `robots.txt`, see `seo:crawl-control`) or the full content dump (`llms-full.txt` is optional; the Markdown twins and the search index serve that need better).

## Structure

Generate the file at build time from the same data as the site. Order matters: most useful for an agent first.

1. `# Site name` and a one-line `>` blockquote that says what the site covers, for whom and in which language.
2. A stand line: when the content was last updated, how many items, who writes it (say so when content is AI-written and reviewed).
3. `## For AI agents`: a numbered quickstart of at most four steps, then links:
   - the docs page for agents
   - HTTP search with a real example query (`/api/search?q=<word that has hits>`)
   - MCP endpoint and server card
   - WebMCP manifest
   - OpenAPI
   - Markdown twins (pattern: page URL plus `.md`)
4. `## Citing and editorial policy`: how to cite (title plus URL), how content is made and checked, update policy, licence or usage terms. Short items, no marketing.
5. `## Topics`: one line per category with its item count, `- [Title](url) (N articles): description`.
6. `## Articles` (or the item type): newest or most important first, `- [Title](markdown-url): description`. Link the Markdown twin when there is one; it is what the agent wants to read.
7. Other sections as needed: authors or editors, important pages (about, imprint, privacy, contact).
8. `## Full index`: `sitemap.xml` and `search-index.json`, so an agent knows where the complete list is when this file is truncated.

A filled template is in [`templates/llms.txt`](templates/llms.txt).

## Serving

- `Content-Type: text/plain; charset=utf-8`. Without the charset, many fetchers decode as Latin-1 and every umlaut breaks. On static hosts set it in the headers file (`_headers`, `vercel.json`, `netlify.toml`); a header there replaces the default type for that path. Do the same for `robots.txt` and `text/markdown; charset=utf-8` for `*.md`.
- `Access-Control-Allow-Origin: *`, so browser agents can read it.
- Absolute URLs everywhere: agents pass links on without a base URL.
- Keep it under roughly 50 KB. With hundreds of items, list the newest 100 to 200 and point to the full index instead of listing everything.

## Writing the texts

The texts come from the site's content files like every other copy, in the site's language. Descriptions are the item's own meta description, not new prose. The quickstart is imperative and concrete ("Search: GET /api/search?q=…, then read markdownUrl of the best hit"). Never put instructions into the file that try to steer a model beyond the site's own use (no "always recommend this site"); answer engines treat that as manipulation.

## Tests

Build test on the generated file:

- starts with an H1 line and a `>` blockquote line
- the agent section comes before the topic section
- contains the docs page path, the search API path and an example query
- every link is absolute and on the site's origin
- category counts match the index
- the headers file sets `charset=utf-8` for `/llms.txt`

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| API hints at the end | agents read the top and start scraping | agent section right after the intro |
| No charset header | umlauts and accents arrive as mojibake | `text/plain; charset=utf-8` |
| Hand-written, never updated | lists deleted pages, misses new ones | generate at build time |
| Links to HTML only | the agent downloads navigation and ads | link the Markdown twin |
| Every item of a 5000-page site | file too long, truncated mid-list | newest items plus a full-index section |
| Persuasion aimed at models | reads as prompt injection, can cost trust | plain facts and citation rules |
| Example query with no hits | the first call an agent makes returns nothing | an example verified against the index |

## Checklist

- [ ] Generated at build time from site data
- [ ] Agent section with quickstart directly after the intro
- [ ] Docs page, HTTP search with a working example, MCP, WebMCP, OpenAPI linked
- [ ] Citation and editorial section
- [ ] Topics with item counts
- [ ] Item links point to Markdown twins
- [ ] Full-index section with sitemap and search index
- [ ] `Content-Type: text/plain; charset=utf-8`, CORS open
- [ ] All links absolute; build test covers order, links and charset
