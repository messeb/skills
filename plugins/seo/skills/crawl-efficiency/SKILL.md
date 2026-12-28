---
description: "Finding and removing by-product requests that crawlers cause on JavaScript sites: framework data files (Nuxt _payload.json and similar), prefetching of visible links, a service worker that precaches the whole site for every visitor, and build chunks. Covers measuring requests per page like a rendering crawler, moving page data into the HTML, prefetch on interaction, registering the service worker with the first input, noindex for data files, what must stay crawlable (JS and CSS), and regression tests for updates and offline use. Use when _payload.json, sw.js, workbox or build chunks top the crawl statistics, when crawl or bandwidth numbers look too high for the number of pages, or when building a prerendered Nuxt, PWA or SPA site."
---

# Crawl efficiency — stop crawlers from downloading by-products

A crawler that executes JavaScript behaves like a new visitor on every page. Whatever the site does for people in the background, it also does for that crawler: load data for linked pages, install a service worker, fill an offline cache. One page view can turn into hundreds of requests that contain nothing new.

The cost is noise in the statistics, server and bandwidth load, and crawl capacity that is not spent on pages. It is rarely a ranking problem by itself, so do not sell it as one.

## When to use

- Crawl statistics list `_payload.json`, `sw.js`, `workbox-*.js` or chunks above real pages
- Request numbers are far higher than pages times visits
- A Nuxt, Next, SvelteKit, Astro or PWA site is built or audited

Not for: blocked crawlers (`seo:ai-crawler-access`), rules in `robots.txt` and sitemaps (`seo:crawl-control`), or loading speed for people (`seo:core-web-vitals`, `seo:resource-hints`).

---

## 1. Measure first

[`scripts/count-crawler-requests.mjs`](scripts/count-crawler-requests.mjs) opens pages in a fresh browser, scrolls with a script but sends no real input, and groups all same-origin requests, including those of the service worker.

```bash
# needs playwright-core in the current project, and Chrome
node <skill>/scripts/count-crawler-requests.mjs https://www.example.com / /blog /blog/some-article
```

Test the deployed site or a production build. A development server behaves differently.

| Group in the output | Normal | Finding |
| --------------------- | -------- | --------- |
| documents | one per page opened | more: prefetching or precaching of pages |
| data files | 0 on a first page view | references in the HTML, or link prefetching |
| worker | 0 without real input | the service worker is registered for everybody |
| scripts and styles | what the page needs to render | prefetch hints for lazy chunks |

Then find the source of each group:

1. **Is the file named in the HTML?** `curl -s <page> | grep -o '[^"]*_payload.json[^"]*'`. Even crawlers without JavaScript see these addresses.
2. **Does a script request it?** Compare the number of requests before and after scrolling: prefetching follows visible links.
3. **Does the service worker request it?** Count the precache list: `curl -s <origin>/sw.js | grep -o 'url:"[^"]*"' | wc -l`.

Check the worker first. Its precache can contain every page **and** every data file, so it hides the other causes.

Reference measurement (prerendered Nuxt PWA, 222 pages, December 2026, same three pages opened with this script):

| Group | All causes present | After fixes 2.1 to 2.3 |
| ------- | -------------------- | ------------------------ |
| scripts and styles | 283 | 21 |
| data files | 260 | 0 |
| documents | 228 | 3 |
| worker | 3 | 0 |
| images, fonts, other | 18 | 6 |
| **total** | **792** | **30** |

739 of the 792 requests came from the first page alone, because the worker started its precache there.

---

## 2. The causes and their fixes

### 2.1 Page data in separate files

Frameworks store the data of a prerendered page in its own file, and the HTML points to it. Every page then costs a second request, often for a few bytes.

**Fix:** put the data into the HTML for the first page view, and keep the file only for navigation inside the app. Nuxt has a setting for this; see [`references/nuxt.md`](references/nuxt.md).

Trade-off: the HTML grows by the size of the data. Measure it compressed. On a reference site with 222 pages it grew by 3 %. With large payloads, first remove data the page does not need.

### 2.2 Prefetching of visible links

Link components load the target as soon as a link is visible. A crawler that renders a page with 30 links requests the data of 30 pages.

**Fix:** prefetch on interaction (hover, focus, touch) instead of visibility. People still get a head start, crawlers do not trigger it.

Trade-off: on touch devices the head start is almost gone. Keep visibility prefetching for one or two links with a high click rate, if measurements support it.

### 2.3 A service worker for everybody

A worker that precaches the site downloads all of it after the first page view. For a crawler that never comes back, and starts each page without stored data, this is pure waste, and it can repeat on every visit.

**Fix, in this order:**

1. **Register with the first real input**: `pointerdown`, `keydown`, `wheel`, `touchstart`. Do not use `scroll`, because scripts cause it too.
2. **Register at once** for two groups: visitors who already have the worker (otherwise they miss updates) and the installed app (it must work offline).
3. **Consider a smaller precache**: shell and main pages first, other pages when they are visited.

Template for Nuxt and Workbox: [`references/nuxt.md`](references/nuxt.md). The logic is the same in any framework.

Trade-off: a visitor who opens a page and leaves without any input cannot open the site offline later.

No user-agent check is needed, and none should be added. Different behavior for named crawlers must be maintained and can look like cloaking.

### 2.4 Hints for lazy chunks

Some build tools write `<link rel="prefetch">` for every lazily imported chunk. A page with 200 optional components then offers 200 files.

**Fix:** remove prefetch hints for chunks that load on demand. Keep preload for what the first view needs.

---

## 3. Data files in search results

Framework data files are not pages. Send `X-Robots-Tag: noindex` for them.

On hosts with a `_headers` file, a general rule and a special rule can both apply, and the values are joined: `index, follow, noindex`. On Cloudflare, remove the inherited header first. The space after `!` is required.

```text
/*
  X-Robots-Tag: index, follow

/*/_payload.json
  ! X-Robots-Tag
  X-Robots-Tag: noindex
```

Check the result with `curl -sI`, not in the file.

**Do not disallow these files in `robots.txt`.** Search engines need the files a page loads to render it, and a disallowed file never shows its `noindex` header.

---

## 4. What stays

- **JavaScript and CSS of the page.** Blocking them breaks rendering in search engines. They remain in the statistics.
- **`sw.js`.** Browsers of returning visitors check it for updates.
- **Known addresses.** Crawlers revisit URLs they have seen before, so numbers fall over days or weeks, not at once.

Say this when you hand over the result. Otherwise the remaining requests look like a failed fix.

---

## 5. Test before release

Changes to a service worker reach people who have an older version. A mistake there can keep them on it. Test all of these against a production build:

| Case | Expected |
| ------ | ---------- |
| Crawler: open and scroll 3 pages without input | no worker, no data files |
| New visitor: one real input | worker registered, cache filled |
| Same visitor offline | visited and precached pages open |
| Returning visitor from each older version still in use | update is offered or applied; new version after refresh |
| The next deployment after this change | update is announced **without** any input |
| Client-side navigation | data file loads on hover or click; page is complete |
| Features that wait for `navigator.serviceWorker.ready` | still work, because the click that starts them is an input |

To simulate updates, build the old release, serve old and new builds one after the other on the same port, and keep the browser profile.

Afterwards measure on the live site too. Filling the cache takes much longer there than on localhost.

---

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| `Disallow: /_nuxt/` or `/*.js$` | search engines cannot render the page | keep assets crawlable |
| `Disallow` for data files | breaks rendering; `noindex` is never seen | `X-Robots-Tag: noindex` |
| Detecting crawlers by user agent in the client | incomplete, looks like cloaking | wait for real input |
| Registering the worker on `scroll` or after a timer | crawlers trigger both | pointer, key, wheel, touch |
| Lazy registration for returning visitors too | they miss updates | register at once if a worker exists |
| Fixing only the reference in the HTML | the precache still loads every file | check the worker first |
| Testing only new visitors | update problems appear after release | test from every older version |
| Promising zero requests | navigation and known URLs remain | name what stays and why |

## Checklist

- [ ] Requests per page measured without real input, before and after
- [ ] No data-file address in the HTML of a first page view
- [ ] Links prefetch on interaction, not on visibility
- [ ] Service worker registered with the first input; at once for returning visitors and the installed app
- [ ] Precache list counted; every group in it is intended
- [ ] Data files send exactly one `X-Robots-Tag`, `noindex`
- [ ] JavaScript and CSS not blocked in `robots.txt`
- [ ] Update path from older versions and the following deployment tested
- [ ] Offline use tested, if the site offers it
- [ ] Owner knows what stays in the statistics and that numbers fall slowly

### Severity guide

- `high` — JavaScript or CSS blocked for search engines; a service-worker change that leaves returning visitors on an old version
- `medium` — full-site precache for every visitor; more by-product requests than page requests
- `low` — small data files referenced in the HTML; data files without `noindex`

## Output format

```text
# Crawl Efficiency — <host>, <date>

| Group | Requests before | Requests after |
|-------|-----------------|----------------|
Pages opened: <n>, no real input, <browser version>

## Causes
1. <group> — <mechanism, with evidence> — <fix> — <trade-off>

## What stays
<files and reason>
```
