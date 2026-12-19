---
description: "Validating that a website is ready for AI agents: a curl smoke test of llms.txt, robots.txt, Markdown twins, HTTP search, MCP endpoint, discovery files and headers; Lighthouse including the agentic-browsing audits run locally without public uploads; WebMCP checks in a real browser; external AI-readiness scanners used with private scans; reading scanner reports critically; and which findings to fix versus accept. Use after building or changing agent access, before a release, or when a scanner or reviewer hands over an AI-readiness report."
---

# AI-readiness validation

Agent access fails quietly: a wrong content type, a blocked path or a missing CORS header looks fine in the browser and breaks every agent. Validate with the same requests an agent makes, then with the tools scanners use, and read their reports with judgment.

## When to use

- After building or changing any agent layer, and before each release
- When a scanner report or an AI reviewer's comparison arrives
- When an agent reports that the site "has no API" or returns broken text

Not for: classic SEO audits (`seo` plugin) or general performance work (`seo:core-web-vitals`).

## 1. Smoke test with curl

[`scripts/check-ai-ready.sh`](scripts/check-ai-ready.sh) checks a deployed or local site in one run:

```bash
bash scripts/check-ai-ready.sh https://www.example.com limescale /guides/descale-kettle
```

Arguments: base URL, a query that must have hits, and the path of one content page. It checks content types with charset, CORS headers, `Agentmap:` and no `Disallow: /api/` in `robots.txt`, the agent section position in `llms.txt`, the Markdown twin, search `200` and `400`, MCP `initialize` and `tools/list`, and that each discovery file parses. Needs `curl` and `jq`. Exit code 1 on any failure, so it fits CI after deploy.

## 2. Unit, build and end-to-end tests

The skill for each layer lists its tests. The ones that catch the most regressions: tool core results, MCP handler branches, OpenAPI contract test against real responses, build test for `llms.txt` order and charset, discovery files' tool names equal the manifest, WebMCP tools present after `DOMContentLoaded` in a browser test.

## 3. Lighthouse, locally

Lighthouse has an agentic-browsing category (WebMCP tools, form annotations, ARD) next to performance, accessibility, best practices and SEO. Check the current Lighthouse docs for its audits; they change between releases.

- Run the Lighthouse CLI directly against a local build served by a static server, three runs per page type, and read the median. Extract scores with `jq` from `--output=json` instead of loading the report, which embeds screenshots.
- Never use a Lighthouse CI configuration that uploads reports to public temporary storage for private or pre-release work; reports contain page content and URLs. Keep `upload.target` on a private server or the filesystem.
- Some agentic audits fetch discovery files by absolute URL; against `localhost` they may fail although production passes. Confirm those on production before treating them as findings.

## 4. WebMCP in a real browser

Start Chrome with `--enable-features=WebMCP` (or the current flag; check the Chrome docs), open a page, run `await document.modelContext.getTools()` in the console and call one tool. An agent extension that uses WebMCP is a second check.

## 5. External scanners

AI-readiness scanners (WebMCP validators, agent-readiness score sites) test discovery, tools, markup and readability from outside. Use the private-scan option when one exists, scan production URLs only after release, and never send pre-release or internal URLs. Many scanners offer an HTTP API; calling it with the same options as the web form gives reproducible results for before/after comparisons.

## Reading reports

Reports from scanners and from AI reviewers ("compare site A with site B") mix real defects, heuristics and opinions. Sort each finding:

| Kind | Example | Action |
| ------ | --------- | -------- |
| Defect | charset missing, `/api/` blocked, schema without required fields, tool error as exception | fix |
| Heuristic below target | content density 12 % on a home page with many teasers, average sentence length | fix if cheap and harmless; otherwise accept and note why |
| Opinion or out of scope | "add more topics", "should have an app" | pass on to the owner as a suggestion |
| Wrong | claims a file is missing that exists (cached, wrong URL) | verify with curl, then dismiss with evidence |

Verify every finding with a request before changing code. Re-run the scanner after the fix and keep the before/after numbers. When a score is already at its maximum, stop: further changes trade real content or accessibility for a metric.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Checking only in the browser | browsers fix charset and CORS issues agents hit | curl with headers |
| Lighthouse CI uploading to public storage | leaks unreleased pages | local CLI or private server |
| Fixing every scanner hint | removes navigation or content for a number | sort findings first |
| Trusting a reviewer's claim unverified | fixes for problems that do not exist | reproduce with a request |
| One Lighthouse run | noisy scores | median of three |

## Checklist

- [ ] `check-ai-ready.sh` passes against production (and in CI after deploy)
- [ ] Layer tests green
- [ ] Lighthouse median of three per page type, run locally without public upload
- [ ] Agentic audits confirmed on production
- [ ] WebMCP tools listed and callable in a real browser
- [ ] Scanner run privately on production; findings sorted, verified, before/after recorded
