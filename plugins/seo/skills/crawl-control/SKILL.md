---
description: Authoring and auditing robots.txt and sitemap.xml — syntax, per-bot directives (Googlebot, Bingbot, GPTBot, Google-Extended, ClaudeBot, PerplexityBot, CCBot), AI-crawler policy, Content-Signal, sitemap formats (URL, image, video, news, sitemap index), hreflang in sitemaps, lastmod hygiene, host/protocol rules, common conflicts (disallow + canonical, noindex in sitemap), validation tools, CI checks, per-page-type recipes, and a complete validation checklist. Use when writing or auditing robots.txt and sitemaps, or deciding an AI-crawler policy.
---

# robots.txt and sitemap.xml — crawl control and discovery

These two files are the contract between a site and its crawlers. `robots.txt` says **what may be crawled**; `sitemap.xml` says **what should be discovered**. They sit next to each other but solve different problems, and the most common bugs come from confusing the two.

This skill is for authoring both files from scratch, integrating them with a build pipeline, and auditing existing files for the conflicts that silently de-rank a site.

---

## 1. The mental model

| File | Purpose | Audience |
| ------ | --------- | ---------- |
| `robots.txt` | **Crawl** control — which URLs a bot may fetch | All well-behaved crawlers (search bots, AI bots, archivers) |
| `sitemap.xml` | **Discovery** — which URLs the site wants found and crawled | Search engines and AI crawlers that respect sitemaps |

Critical distinctions:

- `robots.txt` does **not** control indexing. It controls fetching. A URL disallowed in `robots.txt` can still appear in search results without a snippet if other sites link to it. Use `<meta name="robots" content="noindex">` or the `X-Robots-Tag` HTTP header to control indexing — see **`meta-tags`** for the meta side.
- `sitemap.xml` is a **hint**, not a guarantee. Listing a URL does not force indexing.
- Sitemaps must list **only canonical, indexable URLs** that return HTTP 200. The canonical tag itself is in **`meta-tags`**; canonical URL design (trailing slash, host, parameters) is in **`url-structure`**.
- `robots.txt` does **not** open anything. A CDN or WAF can answer an allowed crawler with 403, and some CDNs add their own rules to the live file. Audit the live file, and test real access with **`ai-crawler-access`**.
- `robots.txt` lives at the **protocol+host root** (`https://example.com/robots.txt`). One per host. Subdomains and HTTP vs HTTPS each need their own.

---

## 2. `robots.txt` — file rules

Full rules and examples: [`references/robots-txt.md`](references/robots-txt.md). Read it when the task touches this area.

Covers: 2.1 Location and discovery; 2.2 Syntax; 2.3 Minimum recommended `robots.txt`; 2.4 Common patterns; 2.5 Per-bot recipes and `Content-Signal`; 2.6 `robots.txt` gotchas.

---

## 3. `sitemap.xml` — structure and rules

Full rules and examples: [`references/sitemap-xml.md`](references/sitemap-xml.md). Read it when the task touches this area.

Covers: 3.1 The basic URL sitemap; 3.2 Element rules; 3.3 Hard limits; 3.4 What belongs in the sitemap; 3.5 Sitemap index — for large sites; 3.6 Image sitemaps; 3.7 Video sitemaps; 3.8 News sitemaps; 3.9 hreflang in sitemaps; 3.10 `lastmod` hygiene.

---

## 4. Wiring `robots.txt` and `sitemap.xml` together

### 4.1 Declare sitemaps in `robots.txt`

```text
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
Sitemap: https://example.com/news-sitemap.xml
```

Multiple `Sitemap:` lines are allowed. Use absolute URLs, including protocol.

### 4.2 Submit sitemap to Search Console / Bing Webmaster

`robots.txt` declaration is enough for discovery; explicit submission gives faster status feedback (errors, indexed counts). Submit:

- The sitemap index URL (not each child sitemap separately).
- One per host (HTTPS bare and HTTPS www are separate hosts in Search Console — verify both, submit to whichever is canonical).

### 4.3 Don't disallow your sitemap

```text
# Bad — blocks the sitemap itself
User-agent: *
Disallow: /sitemap

# Good
User-agent: *
Allow: /sitemap.xml
Allow: /sitemap-pages.xml
```

The default-allow rule already covers this; only an over-aggressive disallow can break it.

### 4.4 Don't disallow URLs that are in the sitemap

A URL listed in the sitemap and disallowed in `robots.txt` is a contradiction. Google logs it as a crawl error.

### 4.5 Don't list `noindex` URLs in the sitemap

Same conflict in the other direction. The sitemap is a discovery hint that says "please index this"; a `noindex` page says "do not index". The sitemap entry is wasted and can throttle crawl budget on legitimate URLs.

---

## 5. Per-page-type recipes

Full rules and examples: [`references/per-page-type-recipes.md`](references/per-page-type-recipes.md). Read it when the task touches this area.

Covers: 5.1 Static marketing site; 5.2 Blog / content site; 5.3 E-commerce; 5.4 Multi-locale content site; 5.5 Single-page application; 5.6 Documentation site; 5.7 Staging and preview environments.

---

## 6. Validation tools and commands

### 6.1 Inspect

```bash
# Fetch robots.txt
curl -sI https://example.com/robots.txt    # 200, text/plain
curl -s  https://example.com/robots.txt

# Fetch sitemap
curl -sI https://example.com/sitemap.xml   # 200, application/xml or text/xml
curl -s  https://example.com/sitemap.xml | head -50

# Count URLs in a sitemap
curl -s https://example.com/sitemap.xml | grep -c '<loc>'

# Walk a sitemap index
curl -s https://example.com/sitemap.xml | grep -oP '(?<=<loc>)[^<]+'

# Validate XML
curl -s https://example.com/sitemap.xml | xmllint --noout -
```

### 6.2 Test robots.txt rules

```bash
# Search Console robots.txt tester (per-site, recommended)
# https://search.google.com/search-console/

# Tools that simulate Googlebot evaluation
# https://technicalseo.com/tools/robots-txt/

# Locally — match a path against a robots.txt
python3 -c '
from urllib.robotparser import RobotFileParser
rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("Googlebot", "https://example.com/admin/"))
print(rp.can_fetch("GPTBot", "https://example.com/blog/"))
'
```

### 6.3 Validate sitemap

```bash
# Validate against the schema
xmllint --schema https://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd https://example.com/sitemap.xml

# Search Console — submit and watch for errors
# Bing Webmaster — Sitemaps tab

# Online validators
# https://www.xml-sitemaps.com/validate-xml-sitemap.html
# https://technicalseo.com/tools/sitemap/
```

### 6.4 Smoke tests for CI

```bash
# Fail if production robots.txt accidentally disallows everything
curl -sf https://example.com/robots.txt | grep -E '^Disallow:\s*/\s*$' && {
  echo "FAIL: production robots.txt contains Disallow: /"
  exit 1
}

# Fail if sitemap is missing or returns non-200
curl -sf -o /dev/null -w '%{http_code}\n' https://example.com/sitemap.xml | grep -q '^200$' || {
  echo "FAIL: sitemap.xml not reachable"
  exit 1
}

# Fail if sitemap declares <0 URLs
[ "$(curl -s https://example.com/sitemap.xml | grep -c '<loc>')" -gt 0 ] || {
  echo "FAIL: sitemap.xml has 0 URLs"
  exit 1
}

# Sample-check that sitemap URLs return 200 and are not noindex
curl -s https://example.com/sitemap.xml \
  | grep -oP '(?<=<loc>)[^<]+' \
  | shuf -n 20 \
  | while read url; do
      code=$(curl -sf -o /tmp/page -w '%{http_code}' "$url")
      if [ "$code" != "200" ]; then
        echo "FAIL: $url returned $code"; exit 1
      fi
      if grep -q 'name="robots"[^>]*content="[^"]*noindex' /tmp/page; then
        echo "FAIL: $url has noindex but is in sitemap"; exit 1
      fi
    done
```

Wire these into the post-deploy job.

---

## 7. Anti-patterns — never ship

- ❌ `robots.txt` returning 5xx for more than a few minutes (Google interprets persistent error as block-everything).
- ❌ `Disallow: /` shipped to production from a staging template.
- ❌ Disallowing CSS or JS — breaks Google's render and Core Web Vitals scoring.
- ❌ Disallowing framework data files (`_payload.json`, `/_next/data/`) — search engines need them to render, and a blocked file never shows its `noindex` header. Send `X-Robots-Tag: noindex`; see `crawl-efficiency`.
- ❌ Treating `Allow` as proof of access — the edge can still block.
- ❌ Using `robots.txt` to deindex — it controls crawling, not indexing. Use `noindex` meta or `X-Robots-Tag`.
- ❌ `noindex:` directive in `robots.txt` — unsupported since 2019.
- ❌ Listing `noindex` URLs in the sitemap — contradictory signal.
- ❌ Listing URLs blocked by `robots.txt` in the sitemap — same.
- ❌ Listing redirected URLs in the sitemap — list the target.
- ❌ Listing 4xx / 5xx URLs — wastes crawl budget.
- ❌ Listing both HTTP and HTTPS variants — only the canonical protocol.
- ❌ Listing both bare-domain and www variants — only the canonical host.
- ❌ Listing URLs that disagree with the page's `<link rel="canonical">`.
- ❌ Bumping `<lastmod>` on every build, regardless of actual content change — Google starts ignoring `lastmod` site-wide.
- ❌ Hand-maintained sitemap.xml on a content site — generate at build time.
- ❌ Sitemap larger than 50 MB or more than 50,000 URLs — split into a sitemap index.
- ❌ Sitemap not declared in `robots.txt`.
- ❌ Sitemap URL using a relative path in `robots.txt` (`Sitemap: /sitemap.xml`). Must be absolute.
- ❌ One giant sitemap covering the whole catalog when content types have very different update cadences.
- ❌ Blocking link-preview bots (`FacebookExternalHit`, `Twitterbot`, `LinkedInBot`, `Slackbot`) — kills social previews.
- ❌ Hreflang declared inline on pages but missing from sitemap when the site is large — high error rate; declare in sitemap.
- ❌ Hreflang clusters in the sitemap that aren't reciprocal — invalidates the cluster.
- ❌ Pagination URLs (`?page=2`, `?page=3`) listed in the sitemap when the canonical is page 1 only.
- ❌ Internal search results listed in the sitemap.
- ❌ Tag / filter pages with fewer than ~5 items listed — thin content dilution.
- ❌ Sitemap served with `text/html` content type — must be `application/xml` or `text/xml`.
- ❌ Sitemap behind authentication.

---

## 8. Validation checklist

Use when auditing existing files. Score each item; report findings with severity.

### `robots.txt`

- [ ] Lives at `https://<host>/robots.txt`, returns 200, `Content-Type: text/plain`.
- [ ] No `Disallow: /` in production.
- [ ] CSS, JS, image directories are crawlable.
- [ ] AI-bot policy matches the team's declared policy (allow / partial / block), per purpose: training, search index, user fetch.
- [ ] The live file equals the one in the repository, or the additions by the CDN are intended.
- [ ] `Content-Signal`, if present, agrees with the bot groups.
- [ ] Link-preview bots not blocked.
- [ ] At least one absolute `Sitemap:` line.
- [ ] No `noindex:` directive (unsupported).
- [ ] No conflicting `Disallow` for URLs that are in the sitemap.
- [ ] `Crawl-delay` not relied on for Google.
- [ ] Different file for staging; staging blocks crawlers via headers, not just robots.

### `sitemap.xml`

- [ ] Lives at the declared URL, returns 200, served as `application/xml` or `text/xml`.
- [ ] Validates against the sitemaps.org schema.
- [ ] All `<loc>` URLs are absolute, canonical, return HTTP 200.
- [ ] No `noindex` URLs included.
- [ ] No URLs blocked by `robots.txt`.
- [ ] No HTTP variants when site is HTTPS.
- [ ] No bare-domain variants when site is www-canonical (or vice versa).
- [ ] `<lastmod>` reflects real content changes.
- [ ] `<lastmod>` agrees with `dateModified` in JSON-LD and visible "Last updated".
- [ ] No `<changefreq>` or `<priority>` (or accept that they are ignored).
- [ ] ≤ 50,000 URLs and ≤ 50 MB per sitemap; otherwise sitemap index used.
- [ ] Multi-locale sites use `xhtml:link` hreflang; clusters reciprocal.
- [ ] Image / video sitemap entries used where the site has substantial media.
- [ ] News sitemap drops articles older than 2 days.
- [ ] Sitemap referenced in `robots.txt` and submitted to Search Console.

### CI / deployment

- [ ] Smoke test fails the deploy if production `robots.txt` disallows everything.
- [ ] Smoke test requests one page with the AI user agents the policy allows.
- [ ] Smoke test verifies `sitemap.xml` returns 200 with > 0 URLs.
- [ ] Smoke test samples sitemap URLs for 200 status and absence of `noindex`.
- [ ] Sitemap regenerated on every content change.
- [ ] Search Console / Bing Webmaster sitemap submission is part of release docs.

### Severity guide

- `high` — `Disallow: /` in production, sitemap missing or 5xx, sitemap full of redirects/404s, sitemap and `robots.txt` contradict, CSS/JS blocked from Googlebot, link-preview bots blocked, sitemap >50 MB / >50k URLs without index.
- `medium` — `noindex` URLs in sitemap, `lastmod` bumped on every build, multi-locale site without sitemap hreflang, missing `Sitemap:` line in `robots.txt`, AI-bot policy not documented, internal search / filter URLs listed.
- `low` — `<changefreq>`/`<priority>` present (harmless), `lastmod` is date-only when timestamp is available, sitemap not split by content type, no smoke tests in CI yet.

---

## 9. Output format

When asked to **generate** these files, return:

1. The complete `robots.txt` for the requested policy level (A, B, or C from section 2.5), with comments.
2. The complete `sitemap.xml` (or sitemap index + child sitemaps) for the site's content shape.
3. A short rationale for non-obvious choices (which AI bots are blocked, why the sitemap is split a particular way).
4. Open questions for any field that needs the project's input (host, locales, staging environment behaviour, AI policy decision).

When asked to **validate** existing files, return:

```text
# robots.txt + sitemap.xml Audit — <host>

## Summary
- robots.txt: <fetched status, size, group count, sitemap declarations>
- sitemap.xml: <fetched status, format, URL count, lastmod sample>
- AI-bot policy: <Allow all | Partial | Block all | Undeclared>, access tested: <yes, see ai-crawler-access | no>
- Conflicts found: <count>
- Overall: <PASS | NEEDS WORK | FAIL>

## Findings
**[HIGH]** <file>:<line or rule> — <issue> — <recommended fix>
**[MEDIUM]** ...
**[LOW]** ...

## Recommended fix order
1. ...
```

Then ask which fixes to apply: all, one severity tier, or single findings. Apply every approved fix with targeted edits, without asking again per fix. Report anything else you notice as a follow-up instead of fixing it. Afterwards re-run the affected checks and update the summary.
