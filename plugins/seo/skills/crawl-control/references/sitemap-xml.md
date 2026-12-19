# robots.txt and sitemap.xml — crawl control and discovery: `sitemap.xml` — structure and rules

Reference for the `crawl-control` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 3.1 The basic URL sitemap
- 3.2 Element rules
- 3.3 Hard limits
- 3.4 What belongs in the sitemap
- 3.5 Sitemap index — for large sites
- 3.6 Image sitemaps
- 3.7 Video sitemaps
- 3.8 News sitemaps
- 3.9 hreflang in sitemaps
- 3.10 `lastmod` hygiene

## 3.1 The basic URL sitemap

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-05-06</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/blog/inp-guide</loc>
    <lastmod>2026-05-06T14:30:00+00:00</lastmod>
  </url>
</urlset>
```

## 3.2 Element rules

| Element | Required | Notes |
| --------- | ---------- | ------- |
| `<loc>` | Yes | Absolute URL. Must match canonical exactly. URL-encoded. ≤ 2048 chars. |
| `<lastmod>` | Recommended | Last meaningful update of the page. ISO 8601 (`YYYY-MM-DD` or full timestamp). |
| `<changefreq>` | No | `always`, `hourly`, `daily`, `weekly`, `monthly`, `yearly`, `never`. **Ignored by Google.** Skip it. |
| `<priority>` | No | 0.0–1.0. **Ignored by Google.** Skip it. |

What Google actually uses:

- **`<loc>`** — the canonical URL.
- **`<lastmod>`** — only when it is honest. If the value drifts from reality, Google ignores `<lastmod>` site-wide for the host.

`changefreq` and `priority` are vestigial. Including them is harmless but wastes file size.

## 3.3 Hard limits

| Limit | Value |
| ------- | ------- |
| URLs per sitemap | 50,000 |
| Uncompressed file size | 50 MB |
| Compressed file (`.xml.gz`) size | 50 MB (decompressed) |
| Sitemaps per sitemap index | 50,000 |
| Sitemap index file size | 50 MB |

Hit any of these limits and split into multiple sitemaps with a sitemap index (section 3.5).

## 3.4 What belongs in the sitemap

**Include**:

- All **canonical** URLs that should be indexed.
- All HTTP 200 URLs.
- All localized variants (each in its own `<loc>`; see hreflang section 3.7).

**Exclude**:

- URLs with `<meta name="robots" content="noindex">`.
- Redirected URLs (301/302). List the **target**, not the source.
- 4xx / 5xx URLs.
- URLs blocked by `robots.txt`.
- Non-canonical URLs (filter parameters, sort orders, tracking variants).
- Internal search result pages.
- Login-walled pages and admin pages.
- HTTP versions when the site serves HTTPS.

A sitemap with non-indexable URLs is a quality signal in the wrong direction.

## 3.5 Sitemap index — for large sites

When a site exceeds 50k URLs or you want to track lastmod per content type, split into multiple sitemaps and reference them from a sitemap index.

**`/sitemap.xml`** (the index):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://example.com/sitemap-pages.xml</loc>
    <lastmod>2026-05-06</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemap-blog.xml</loc>
    <lastmod>2026-05-06</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemap-products-1.xml</loc>
    <lastmod>2026-05-06</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemap-products-2.xml</loc>
    <lastmod>2026-05-05</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemap-images.xml</loc>
    <lastmod>2026-05-06</lastmod>
  </sitemap>
</sitemapindex>
```

Then each child sitemap is a normal `<urlset>`.

Splitting strategies:

- By content type (pages, blog, products, authors).
- By language (`sitemap-en.xml`, `sitemap-de.xml`).
- By date / shard for very large sites (`sitemap-blog-2025.xml`, `sitemap-blog-2026.xml`).

## 3.6 Image sitemaps

Inline image entries in URL sitemaps (not separate files):

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>https://example.com/blog/inp-guide</loc>
    <lastmod>2026-05-06</lastmod>
    <image:image>
      <image:loc>https://example.com/og/inp-guide.png</image:loc>
      <image:title>INP — Core Web Vital responsiveness metric</image:title>
      <image:caption>Diagram of INP measurement across the lifetime of a page visit</image:caption>
    </image:image>
    <image:image>
      <image:loc>https://example.com/images/inp-flame-chart.webp</image:loc>
      <image:title>Long-task profile of a slow click handler</image:title>
    </image:image>
  </url>
</urlset>
```

Limit: 1,000 images per `<url>`.

## 3.7 Video sitemaps

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url>
    <loc>https://example.com/blog/inp-guide</loc>
    <video:video>
      <video:thumbnail_loc>https://example.com/videos/inp.jpg</video:thumbnail_loc>
      <video:title>INP — what it is and how to fix it</video:title>
      <video:description>A 4-minute walkthrough of INP, its threshold, and three concrete fixes.</video:description>
      <video:content_loc>https://example.com/videos/inp.mp4</video:content_loc>
      <video:duration>240</video:duration>
      <video:publication_date>2026-05-06T09:00:00+00:00</video:publication_date>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>
  </url>
</urlset>
```

## 3.8 News sitemaps

For sites eligible for Google News only. Articles must be ≤ 2 days old at the time of crawl.

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  <url>
    <loc>https://example.com/news/2026-05-06-inp-update</loc>
    <news:news>
      <news:publication>
        <news:name>Example News</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>2026-05-06T09:00:00+00:00</news:publication_date>
      <news:title>Google updates INP threshold for Core Web Vitals</news:title>
    </news:news>
  </url>
</urlset>
```

Drop news entries automatically once they age past 2 days.

## 3.9 hreflang in sitemaps

For multi-locale sites, declaring hreflang in the sitemap is more reliable than declaring it inline on every page (it scales and avoids missing reciprocal links). For the per-page `<link rel="alternate" hreflang>` version see **`meta-tags`**; for URL-shape decisions across locales (path prefix vs subdomain vs ccTLD) see **`url-structure`**.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://example.com/blog/inp-guide</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/blog/inp-guide"/>
    <xhtml:link rel="alternate" hreflang="de" href="https://example.com/de/blog/inp-guide"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr/blog/inp-guide"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/blog/inp-guide"/>
  </url>
  <url>
    <loc>https://example.com/de/blog/inp-guide</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/blog/inp-guide"/>
    <xhtml:link rel="alternate" hreflang="de" href="https://example.com/de/blog/inp-guide"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr/blog/inp-guide"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/blog/inp-guide"/>
  </url>
  <!-- repeat for every locale variant -->
</urlset>
```

Rules:

- Every locale variant is a separate `<url>` entry.
- Every `<url>` entry lists **all** alternates including itself.
- All `hreflang` clusters must be reciprocal across `<url>` entries.

## 3.10 `lastmod` hygiene

Google ignores `lastmod` site-wide if it consistently does not match real changes.

- Use the **actual modification time** of the page's content. For static-site generators, this is the file mtime or the latest commit touching the source.
- Don't bump `lastmod` on every build. If only the layout/CSS changed and the URL's primary content is the same, do not change `lastmod`.
- Use full ISO 8601 timestamps when possible (`2026-05-06T14:30:00+00:00`), not just the date.
- Match `lastmod` in the sitemap to `dateModified` in the page's JSON-LD and the visible "Last updated" date — these three should agree.
