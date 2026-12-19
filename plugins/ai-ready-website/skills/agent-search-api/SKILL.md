---
description: "Site search that agents can call over plain HTTP GET and that answers natural-language questions: endpoint shape (q, facet, limit), JSON response with total, partial flag, hits with page and Markdown URLs, snippet and relative score, 400 errors with a next step, CORS and caching, plus ranking for agent queries (field weights, whole-word versus inside-word matches, title-start bonus, stopwords per language, partial matches for long questions, diacritic folding). Use when agents cannot add an MCP connector, when question-style queries return nothing, or when ranking or relevance scores are requested."
---

# Agent search API

Many agents can fetch a URL but cannot add an MCP connector. A `GET /api/search?q=…` that returns JSON is the cheapest way to let them search, and it is the same `search_<items>` tool from the shared core. Agents also search differently from people: they send whole questions ("how do I remove limescale from tap water"), so the ranking must cope with question words and words no page uses.

## When to use

- Adding agent search next to or before an MCP endpoint
- Agents or reviewers report that question-style queries return no hits
- A reviewer asks for a relevance score, a fallback strategy or documented errors

Not for: full-text search over millions of documents (use a search engine and wrap it in the same response shape), or personalised search.

## Endpoint

`GET /api/search?q=<query>&category=<facet id>&limit=<1–20>`

| Case | Status | Body |
| ------ | -------- | ------ |
| hits or no hits | `200` | `{ query, total, partial?, hits: [...] }` |
| `q` missing or shorter than the minimum | `400` | `{ "error": "query needs at least 2 characters." }` |
| unknown facet value | `400` | `{ "error": "Unknown category: x. Use an id from list_categories." }` |
| server failure | `500` | `{ "error": "Internal error." }` |
| other method than GET, HEAD, OPTIONS | `405` | with `Allow` |

Each hit: `title`, `url` (absolute), `markdownUrl` (absolute), `description`, the facet, `updated`, `snippet` (about 180 characters around the first match, cut at word boundaries), `score` (rounded to two decimals; relative within one query, not comparable across queries; say so in the docs).

Headers: `Access-Control-Allow-Origin: *`, `X-Robots-Tag: noindex`, `Cache-Control: public, max-age=300` on `200`, `no-store` on errors. The endpoint reads only the public index, so caching and open CORS are safe.

An unknown facet value is an error, not an empty list: an empty list makes the agent conclude the site has nothing on the topic.

## Ranking for agent queries

The reference implementation is [`references/search.ts`](references/search.ts). Its rules, each with the reason:

1. **Normalise** both sides: lower case, diacritics removed, language-specific folding (German ß → ss). "Küche", "KÜCHE" and "kuche" then match.
2. **Tokenise and drop stopwords**: question words, pronouns, articles, prepositions, helper verbs and filler like "best" or "quickly". If only stopwords remain, keep them all, so a query like "how to" still searches something. Keep one stopword list per site language; the reference ships English and German lists.
3. **Score each term by its best field**: title 10, tags 6, description 3, facet label 2, body 1. A match at a word start counts fully; a match inside a word counts half. That still finds compounds ("tomato" inside "tomatoplants") but ranks whole words first.
4. **Small tie-breakers below one weight step**: +2 when the title starts with the term, +0.25 for each further field that contains it. A title "Limescale in the bathroom" then outranks "Bathroom cleaning: limescale and mould" for "limescale".
5. **All terms must match**, by default. Two-term queries stay strict.
6. **Partial fallback for long queries**: with three or more terms and no full match, return documents matching at least two thirds of the terms (`ceil(2n/3)`), and set `partial: true`. Questions often contain one word no page uses ("tap water" when pages say "drinking water"). The flag tells the agent the hits are approximate; on-site UIs can show a hint.
7. **Sort** by score, then by date (newer first).

Facet counts (hits per category) should apply the other facets' selection but not their own, so a filter's options never collapse to the chosen one.

## Tests

- normalisation: casing, diacritics, ß
- stopwords: a question with a content word finds the same as the content word alone; a stopword-only query still searches
- inside-word match ranks below whole-word match
- title-start bonus orders two otherwise equal titles
- partial fallback: three-term query with one unknown word returns hits with `partial: true`; a two-term query does not
- API: `200` shape with absolute URLs and score; `400` for short query and unknown facet; CORS and cache headers

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Search only via MCP | agents without a connector scrape HTML | a GET endpoint with the same results |
| Strict AND over a whole question | "how do I…" queries return nothing | stopwords out, partial fallback for long queries |
| Silent empty list for a bad facet | agent concludes the topic is not covered | `400` with the valid ids named |
| Score without explanation | agents compare scores across queries | document "relative within one query" |
| Hits without Markdown URL | a second request to the HTML page | `markdownUrl` in every hit |
| Only exact word matches | compounds and plurals miss | inside-word matches at half weight |
| Stopword list from another language | removes real content words | one list per site language |

## Checklist

- [ ] `GET /api/search` with `q`, facet, `limit`; same logic as the search tool
- [ ] `200` with `query`, `total`, `partial?`, hits incl. absolute URLs, snippet, score
- [ ] `400` with a next step for short query and unknown facet; `405`, `500` JSON
- [ ] CORS open, `noindex`, cache on success only
- [ ] Normalisation, stopwords per language, field weights, inside-word half weight
- [ ] Partial fallback from three terms, flagged
- [ ] Documented in OpenAPI, `llms.txt` and the docs page with a working example
