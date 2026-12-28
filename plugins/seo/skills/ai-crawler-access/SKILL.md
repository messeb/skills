---
description: "Whether AI crawlers can really reach a site: the difference between what robots.txt allows and what the CDN, WAF or bot protection blocks, the three kinds of AI traffic (training, search index, fetch on behalf of a user), testing with crawler user agents, reading 403 patterns, Cloudflare AI Crawler and Agent access policies, managed robots.txt and Content-Signal, verifying real crawlers by IP range, and reading AI crawler statistics without mistaking requests for citations. Use when AI crawlers get 403 or challenges, when a site is missing from ChatGPT, Claude or Perplexity answers, when setting or checking an AI-crawler policy at the edge, or when interpreting AI crawl dashboards."
---

# AI crawler access — what the edge really lets through

`robots.txt` states a wish. The CDN decides. A site can allow every AI crawler in `robots.txt` and still answer them with 403, because bot protection in front of the server blocks them first. Nothing on the site shows this: the pages work for people, and validators that only read `robots.txt` report a pass.

This skill checks the access layer. For the rules in the file itself see `seo:crawl-control`; for page-level tags see `seo:meta-tags`; for what crawlers waste once they are in, see `seo:crawl-efficiency`.

## When to use

- AI crawlers get 403, 429 or a challenge page
- A site is not cited or found by AI assistants although `robots.txt` allows them
- The team decides or changes its AI-crawler policy
- Someone asks what an AI crawl dashboard means

Not for: getting around the bot protection of a site you do not run. Test only sites the user owns or is asked to audit, with a handful of requests.

---

## 1. Three kinds of AI traffic

Decide per purpose, not for "AI" as a whole. Blocking training does not require blocking search.

| Purpose | What it does | Examples | Blocking it costs |
| --------- | -------------- | ---------- | ------------------- |
| Training | collects content for models | `GPTBot`, `ClaudeBot`, `CCBot`, `Bytespider` | future models know less about the site |
| Search index | finds and ranks pages for AI answers | `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot` | the site disappears from AI search results |
| User fetch | opens a page because a person asked | `ChatGPT-User`, `Claude-User`, `Perplexity-User` | the assistant cannot read a link the person gave it |

- Operators may ignore `robots.txt` for user fetches, because a person started them. OpenAI and Perplexity say so in their crawler docs. Only the edge can block these.
- `Google-Extended` and `Applebot-Extended` are only tokens in `robots.txt`. No request carries them as a user agent, so testing them with `curl` proves nothing.
- An operator can use one crawl for two purposes when both of its bots are allowed. OpenAI documents this for `GPTBot` and `OAI-SearchBot`.

Names and purposes change within months. Check the operator's own page before you report or configure one:

- OpenAI: <https://developers.openai.com/api/docs/bots>
- Anthropic: <https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler>
- Perplexity: <https://docs.perplexity.ai/guides/bots>

The training decision belongs to the site owner. Present the options and the cost; never switch training on or off as a side effect of another fix.

---

## 2. Test the access

[`scripts/check-ai-crawlers.sh`](scripts/check-ai-crawlers.sh) requests a few paths with each crawler's user agent, prints the status codes, and compares the start page with a browser and an unknown bot.

```bash
scripts/check-ai-crawlers.sh https://www.example.com / /blog/some-article /llms.txt
```

1. Test the start page, one deep content page and one machine file (`/llms.txt`, `/sitemap.xml`). Rules can differ by path.
2. Test the canonical host. A redirect from the bare domain hides the real answer.
3. Read the body of a 403, not only the status. A short plain-text answer from the CDN is an edge block; an HTML page from the application is something else.
4. Fetch `robots.txt` as well. It is often reachable even for a blocked bot, which makes the block harder to notice.

### Read the pattern

| Result | Likely cause | Look at |
| -------- | -------------- | --------- |
| Training bots 403, search and user bots 200 | edge policy "block AI training" | AI crawler policy of the CDN |
| All AI bots 403, Googlebot name 200 | general AI-bot block or WAF rule | CDN bot settings, custom rules |
| Unknown bot name also 403 or challenged | generic bot protection | bot fight mode, browser integrity check, rate limits |
| Browser user agent also 403 | IP, country or rate rule | firewall events; repeat from another network |
| All 200, but real crawlers show 403 in the logs | rule on IP or behavior, not on name | firewall events filtered by crawler |
| 200 with a challenge page in the body | JavaScript challenge | bot settings; crawlers cannot solve it |

### Limits of the test

The test sends the name, not the crawler's IP address. So:

- **403 is strong evidence** that the name is blocked.
- **200 is weaker evidence.** A CDN that verifies crawlers by IP can treat the real one differently, in both directions. Confirm with the CDN's crawler log over the next days.
- Report it as "requests with this user agent", never as "GPTBot can read the site".

---

## 3. Fix it at the edge

### Cloudflare

Menu names change; check <https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/> if they do not match.

1. Open **Security > Settings** of the domain and filter by **Bot traffic**.
2. Open **AI Crawler and Agent access policies**. Set **Search**, **Agent** and **Training** separately. "Allow (do not block)" lets requests through. Training also covers mixed-purpose crawlers.
3. Still blocked? Check single crawlers under **AI Crawl Control**, then custom rules under **Security rules**.
4. Still unclear? **Security > Analytics > Events** names the rule that blocked a request.
5. Run the script again. Changes were visible within minutes in practice.

**Bot fight mode** and **AI Labyrinth** are separate switches. Bot fight mode can challenge legitimate crawlers and cannot be limited with custom rules.

**Managed `robots.txt`:** Cloudflare can put its own block before the site's file. This happens when Bot Preference Sync is on and at least one policy blocks. The file in the repository then differs from the file on the live site, so always audit the live one. With all policies on "allow", the site's own file is served unchanged.

### Other CDNs and WAFs

Look for the same four things: an AI-bot category, a generic bot score rule, a rate limit, and an event log that names the rule. To allow a crawler safely, match user agent **and** the operator's published IP ranges. A rule on the user agent alone lets anyone in who copies the name.

---

## 4. Keep the layers consistent

A policy is stated in up to five places. They must say the same thing:

| Layer | Example | Enforced? |
| ------- | --------- | ----------- |
| Edge or WAF | AI policy of the CDN | yes |
| `robots.txt` groups | `User-agent: GPTBot` / `Allow: /` | voluntary |
| `Content-Signal` in `robots.txt` | `search=yes, ai-input=yes, ai-train=no` | voluntary |
| Response header | `X-Robots-Tag: noindex` | by crawlers that support it |
| Meta tags | `<meta name="robots">` | by crawlers that support it |

`Content-Signal` separates three uses: `search` (index and links), `ai-input` (answers and grounding) and `ai-train` (training). It is a preference and a reservation of rights, not a lock. Syntax: `seo:crawl-control`, robots.txt reference.

Typical contradiction: `ai-train=yes` and `Allow: /` for `GPTBot` in the repository, while the CDN default blocks training. Ask which one is meant, then change the other.

---

## 5. Read AI crawl statistics correctly

- **Requests are not citations.** A table of "most visited pages" counts fetches by crawlers. It does not show that a page was used in an answer, whatever its subtitle says. Referrals from AI platforms are the closer signal.
- **Technical files at the top are a finding.** `_payload.json`, `sw.js`, `workbox-*.js` or build chunks above real pages mean that crawlers execute JavaScript and load by-products. Continue with `seo:crawl-efficiency`.
- **Equal counts are a clue.** Files with nearly the same number of requests are usually loaded by the same mechanism, for example a service worker and its library.
- **Old requests stay in the table** until the selected period has passed. Compare equal periods before and after a change.

---

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Checking only `robots.txt` | the edge can still answer 403 | request pages with crawler user agents |
| Trusting a scanner's "AI bots not blocked" | many scanners only read `robots.txt` | run the script |
| One switch for "AI bots" | blocks AI search together with training | decide per purpose |
| Auditing the `robots.txt` in the repository | the CDN may change it | fetch the live file |
| Reporting 200 as proof of access | the test cannot imitate the IP address | say what was tested; confirm in the CDN log |
| Allow rule on the user agent only | anyone can send that name | user agent plus published IP ranges |
| Switching off all bot protection | opens the site to abuse | allow the wanted purposes only |
| Reading request counts as citations | they measure fetching | use referrals and manual checks in the assistants |

## Checklist

- [ ] The owner decided per purpose: training, search index, user fetch
- [ ] Start page, deep page and one machine file tested with the current crawler names
- [ ] Browser and unknown-bot requests compared
- [ ] Live `robots.txt` read, including blocks added by the CDN
- [ ] Edge policy, `robots.txt`, `Content-Signal`, headers and meta tags agree
- [ ] After a change: test repeated, with the date noted
- [ ] Real crawler requests confirmed in the CDN log a few days later
- [ ] Bot names checked against the operators' docs

### Severity guide

- `high` — search-index or user-fetch bots blocked although the owner wants to be found; Googlebot or Bingbot blocked
- `medium` — layers contradict each other; training policy at the edge differs from the declared one; CDN changes `robots.txt` without the team knowing
- `low` — outdated bot tokens; policy not documented

## Output format

```text
# AI Crawler Access — <host>, <date>

Policy: training <allow|block|undecided>, search <...>, user fetch <...>

| User agent | Purpose | / | <deep page> | <machine file> |
|------------|---------|---|-------------|----------------|

Tested by user agent only, from one network. Real crawlers may be treated differently.

## Findings
**[HIGH]** <layer> — <issue> — <recommended fix>

## Contradictions between layers
<layer A says ... / layer B says ...>
```
