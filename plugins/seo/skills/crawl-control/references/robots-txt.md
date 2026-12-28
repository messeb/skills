# robots.txt and sitemap.xml — crawl control and discovery: `robots.txt` — file rules

Reference for the `crawl-control` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 2.1 Location and discovery
- 2.2 Syntax
- 2.3 Minimum recommended `robots.txt`
- 2.4 Common patterns
- 2.5 Per-bot recipes
- 2.6 `robots.txt` gotchas

## 2.1 Location and discovery

- Must be at `https://<host>/robots.txt`. Not `/robots/`, not `/seo/robots.txt`.
- Must be served as `text/plain` with `200 OK`.
- A **404** for `robots.txt` is interpreted as "no rules; crawl everything".
- A **5xx** for more than ~30 days is interpreted as "do not crawl anything" by Google. A persistent server error here will tank a site.
- Maximum size: 500 KiB (Google). Beyond that, content is ignored.
- UTF-8 encoded. BOM is allowed but not recommended.

## 2.2 Syntax

```text
# Comments start with #
User-agent: <bot name OR *>
Disallow: <path>
Allow: <path>
Sitemap: <absolute URL>
Crawl-delay: <seconds>   # not honoured by Googlebot
```

Rules:

- Grouped by `User-agent`. Each group ends at the next `User-agent` line or end of file.
- A blank line between groups is conventional; it does not split groups.
- Paths are case-sensitive and start with `/`. They are URL-paths, not regex.
- Wildcards: `*` matches any sequence; `$` anchors the end.
- Most-specific match wins between `Allow` and `Disallow` in Googlebot and Bingbot. In ambiguous cases, `Allow` wins.
- Multiple `User-agent` lines for one group is allowed (rules apply to all listed bots).
- The `*` group is the **fallback** for bots that don't match any specific group. Once a bot matches a specific group, the `*` group does not apply to it.
- `Sitemap:` is global — its location in the file does not matter; it is not associated with any user-agent group.

## 2.3 Minimum recommended `robots.txt`

```text
# Allow all crawlers; declare sitemap
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```

This is the right default for almost every site. Deviate only with reason.

## 2.4 Common patterns

### Block search results, filters, and other crawl traps

```text
User-agent: *
Disallow: /search
Disallow: /*?utm_*
Disallow: /*?sort=
Disallow: /*?filter=
Disallow: /cart
Disallow: /checkout
Allow: /

Sitemap: https://example.com/sitemap.xml
```

### Block staging / preview

Block at the **edge** (HTTP basic auth, IP allowlist, or `X-Robots-Tag: noindex` header) — relying on `robots.txt` alone is fragile. If you must use `robots.txt`:

```text
User-agent: *
Disallow: /
```

Ship a different `robots.txt` per environment. Never let production deploy with a `Disallow: /` `robots.txt`.

### Allow CSS / JS

Never block CSS or JS. Google needs them to render the page and assess Core Web Vitals.

```text
# Bad — Google cannot render the page
User-agent: *
Disallow: /assets/

# Good
User-agent: *
Allow: /
```

If a directory mixes assets and admin code, allow the assets explicitly:

```text
User-agent: *
Disallow: /admin/
Allow: /admin/static/
```

## 2.5 Per-bot recipes

This section covers `robots.txt` rules per bot. For the per-bot **meta tag** version (`<meta name="GPTBot" …>`) see **`meta-tags`** (AI crawler controls). The two layers should agree — diverging robots.txt and meta tags produces ambiguous signals.

### Search bots — keep crawled

```text
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: DuckDuckBot
Allow: /
```

Specific groups are usually unnecessary because the `*` group already allows them. Add them only when one bot needs different rules.

### AI / LLM bots — three policy levels

The right policy is a business decision. Surface it to the team rather than guessing.

**Level A — Allow all (maximum AI surface area):**

```text
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```

**Level B — Allow AI search, block AI training:**

```text
# Allow AI-powered search to read pages live
User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-User
Allow: /

# Block scraping for model training
User-agent: GPTBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: anthropic-ai
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: cohere-ai
Disallow: /

User-agent: Bytespider
Disallow: /

# Default
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```

**Level C — Block all AI bots:**

```text
User-agent: GPTBot
Disallow: /

User-agent: ChatGPT-User
Disallow: /

User-agent: OAI-SearchBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: PerplexityBot
Disallow: /

User-agent: Perplexity-User
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Claude-SearchBot
Disallow: /

User-agent: Claude-User
Disallow: /

User-agent: anthropic-ai
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: cohere-ai
Disallow: /

User-agent: Bytespider
Disallow: /

# Keep search bots
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```

None of the three levels is enforced by this file. User-triggered fetchers (`ChatGPT-User`, `Perplexity-User`) may ignore it, because a person asked for the page. To enforce Level B or C, set the same policy at the CDN; to be sure that Level A works, test it. Both: `seo:ai-crawler-access`.

### `Content-Signal` — state the use, not only the access

`Allow` and `Disallow` control fetching. `Content-Signal` states what the fetched content may be used for:

```text
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
```

| Signal | Use |
| -------- | ----- |
| `search` | search index with links and short excerpts; not AI summaries |
| `ai-input` | input for AI answers: grounding, retrieval |
| `ai-train` | training or fine-tuning models |

- `yes` permits, `no` refuses, a missing signal says nothing.
- It is a preference and a reservation of rights, not a lock. Combine it with bot groups and edge rules.
- It belongs to the `User-agent` group it stands in. A bot with its own group does not read the signal in the `*` group, so repeat it there if it should apply.
- Keep it consistent: `ai-train=yes` next to `Disallow: /` for `GPTBot` leaves the policy open to interpretation.
- Cloudflare adds these signals itself when its managed `robots.txt` is active. Check the live file for duplicates.

### Bot reference

Crawler names change often: operators add, split and retire user agents within months. Treat the table below as a starting list, not as current fact. Before you write or audit an AI-bot policy, check each operator's published crawler documentation for the current user-agent tokens and what each one is used for, and search for any token you do not confidently recognize, spelled as written.

| User-agent | Operator | Purpose |
| ------------ | ---------- | --------- |
| `Googlebot` | Google | Search index |
| `Googlebot-Image` | Google | Image search |
| `Googlebot-News` | Google | News |
| `Googlebot-Video` | Google | Video |
| `Google-Extended` | Google | Gemini training & grounding |
| `Bingbot` | Microsoft | Search index (also feeds Bing Chat / Copilot) |
| `DuckDuckBot` | DuckDuckGo | Search index |
| `Yandex` | Yandex | Search index |
| `Baiduspider` | Baidu | Search index |
| `GPTBot` | OpenAI | Training |
| `ChatGPT-User` | OpenAI | On-demand fetch when a ChatGPT user asks; may ignore `robots.txt` |
| `OAI-SearchBot` | OpenAI | ChatGPT Search index |
| `ClaudeBot` | Anthropic | Training |
| `Claude-SearchBot` | Anthropic | Search quality for Claude |
| `Claude-User` | Anthropic | On-demand fetch when a Claude user asks |
| `anthropic-ai`, `Claude-Web` | Anthropic | Older tokens, no longer in Anthropic's docs |
| `PerplexityBot` | Perplexity | Index |
| `Perplexity-User` | Perplexity | On-demand fetch; generally ignores `robots.txt` |
| `cohere-ai` | Cohere | Training |
| `CCBot` | Common Crawl | Open dataset (used by many model trainers) |
| `Bytespider` | ByteDance | Training |
| `Applebot` | Apple | Siri / Spotlight search |
| `Applebot-Extended` | Apple | Apple Intelligence training |
| `Amazonbot` | Amazon | Alexa / search |
| `FacebookExternalHit` | Meta | Link previews |
| `Twitterbot` | X / Twitter | Link previews |
| `LinkedInBot` | LinkedIn | Link previews |
| `Slackbot` | Slack | Link previews |
| `Discordbot` | Discord | Link previews |
| `TelegramBot` | Telegram | Link previews |

Link-preview bots (`FacebookExternalHit`, `Twitterbot`, etc.) should **always** be allowed unless you intentionally do not want shareable previews. Blocking them breaks social sharing.

## 2.6 `robots.txt` gotchas

- **`Disallow:` with empty value means "disallow nothing"**, i.e. allow all. `Disallow: /` means "disallow everything".
- **`User-agent:` matches the longest token prefix** for Googlebot. `Googlebot` matches both `Googlebot` and `Googlebot-Image` (the latter via fallback if it has no specific group, but if `Googlebot-Image` has its own group it overrides).
- **Most-specific path wins.** With `Disallow: /admin/` and `Allow: /admin/login`, `/admin/login` is allowed.
- **`Crawl-delay:` is ignored by Googlebot** (Google uses its own crawl-budget logic). Bingbot and Yandex honour it. Do not rely on it for Google.
- **Comments (`#`) work only at line start or after content on the same line.** No `/* */` block comments.
- **Don't use `noindex:` in `robots.txt`.** Google supported it briefly and dropped support in 2019. It is silently ignored.
- **Disallowed URLs can still appear in SERPs** (without snippet) if other sites link to them. To prevent indexing, use `<meta name="robots" content="noindex">` and **do not** disallow the URL in `robots.txt` — Google must be allowed to crawl the URL to see the noindex.
- **HTTP vs HTTPS and bare vs www subdomain are separate hosts.** `robots.txt` for each.
- **Trailing slashes matter.** `Disallow: /admin` blocks `/admin`, `/admin/anything`, `/administrator`. `Disallow: /admin/` only blocks paths under `/admin/`.
