---
description: "Keeping a strict Content-Security-Policy while a static site ships inline scripts (theme switch, analytics hook, island loader, WebMCP and AI loaders): hash every executable inline script at build time and add the sha256 sources to script-src in the headers file, treat JSON and JSON-LD script blocks as data, avoid unsafe-inline, and test that every inline script is covered. Use when adding inline scripts to a site with a CSP, when a CSP blocks an agent or AI feature, or when reviewing a policy that relies on unsafe-inline."
---

# Inline scripts under a strict CSP

Agent features add small inline scripts: a WebMCP loader, an on-device AI feature detect, a copy-button script. A strict CSP (`script-src 'self'`) blocks them, and the easy fix, `'unsafe-inline'`, removes most of the protection. On a static site the exact script bodies are known at build time, so hash them.

## When to use

- A static or pre-rendered site with a CSP in a headers file (`_headers`, `vercel.json`, `netlify.toml`, server config)
- An agent or AI feature works locally but is blocked in production
- A policy contains `'unsafe-inline'` for scripts

Not for: server-rendered pages with per-request content in scripts (use a nonce per response instead).

## Method

1. **Collect** after the build: for every HTML file, every `<script>` without `src` whose `type` is empty, `module`, `text/javascript` or `application/javascript`. Skip `application/json`, `application/ld+json` and other data types: the browser does not execute them and CSP does not govern them.
2. **Hash** each body exactly as written between the tags (no trimming), `sha256`, base64: `'sha256-…'`.
3. **Write** the deduplicated, sorted hashes after `script-src 'self'` in the built headers file. Fail the build if no CSP line with `script-src 'self'` is found, rather than shipping without hashes.
4. **Keep inline scripts stable.** Any change in an inline body changes its hash; generating them at build time handles that. Do not inject per-request values into inline scripts.
5. **Prefer external modules** for anything larger than a loader; they are covered by `'self'` and cached.
6. **Test**: a build test parses every page, hashes its executable inline scripts and asserts each hash is in the CSP; a browser test checks the console for CSP violations on the main page types.

Reference implementation: [`references/csp-hashes.ts`](references/csp-hashes.ts).

## Related headers

- `connect-src` must allow the endpoints the page calls (`'self'` for the site's own API and search index).
- Third-party analytics or CAPTCHA hosts go into `script-src` and `connect-src` by name.
- `worker-src`, `frame-src` only when used.
- Report violations to an endpoint (`report-to`) during rollout, then tighten.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| `'unsafe-inline'` in `script-src` | any injected script runs | hashes of the known inline scripts |
| Hashing JSON-LD and JSON blocks | needless churn; they are not executed | skip data script types |
| Trimming bodies before hashing | hash does not match what the browser computes | hash the exact body |
| Silently skipping when no CSP line is found | ships without protection or with broken scripts | fail the build |
| Hand-maintained hash list | breaks on the next change | compute at build time |

## Checklist

- [ ] Executable inline scripts collected from built HTML; data types skipped
- [ ] Exact-body sha256 hashes added to `script-src` in the built headers file
- [ ] Build fails without a CSP line to extend
- [ ] No `'unsafe-inline'` for scripts
- [ ] Build test covers every page; browser test finds no CSP violations
