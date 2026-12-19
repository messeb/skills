# robots.txt and sitemap.xml — crawl control and discovery: Per-page-type recipes

Reference for the `crawl-control` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 5.1 Static marketing site
- 5.2 Blog / content site
- 5.3 E-commerce
- 5.4 Multi-locale content site
- 5.5 Single-page application
- 5.6 Documentation site
- 5.7 Staging and preview environments

## 5.1 Static marketing site

`robots.txt`:

```text
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```

`sitemap.xml`: every public page, generated at build.

## 5.2 Blog / content site

`robots.txt`:

```text
User-agent: *
Disallow: /search
Disallow: /tag/*?page=
Allow: /

Sitemap: https://example.com/sitemap.xml
```

`sitemap.xml` index pointing at:

- `sitemap-pages.xml` — static pages (home, about, contact).
- `sitemap-blog.xml` — articles, with `<lastmod>` per article.
- `sitemap-authors.xml` — author profile pages with substantive content.
- `sitemap-tags.xml` — tag/category pages with at least 5 posts.

Exclude:

- Pagination (`/blog?page=2`) — canonical to page 1 with self-canonical, or list only page 1 in sitemap.
- Tag pages with fewer than 5 posts — they are thin and dilute.

## 5.3 E-commerce

`robots.txt`:

```text
User-agent: *
Disallow: /cart
Disallow: /checkout
Disallow: /account
Disallow: /*?sort=
Disallow: /*?filter=
Disallow: /*?utm_*
Allow: /

Sitemap: https://example.com/sitemap.xml
```

`sitemap.xml` index:

- `sitemap-pages.xml`
- `sitemap-categories.xml`
- `sitemap-products-1.xml` … `sitemap-products-N.xml` (50k each)
- `sitemap-images.xml`

`<lastmod>` updates whenever:

- Title, description, price, or availability changes.
- Reviews are added (stale-product penalty).
- Stock comes back in.

## 5.4 Multi-locale content site

```text
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```

`sitemap.xml` index:

- `sitemap-en.xml`
- `sitemap-de.xml`
- `sitemap-fr.xml`

Each locale sitemap uses the `xhtml:link` pattern from section 3.9. Every locale variant lists every alternate including itself.

## 5.5 Single-page application

The app shell is one URL; the actual pages must each have their own URL (history API or hash-bang resolution server-side). The sitemap lists those URLs.

For hybrid sites, only list **server-rendered** URLs in the sitemap. Client-only routes are not reliably indexed.

## 5.6 Documentation site

`robots.txt`:

```text
User-agent: *
Disallow: /search
Allow: /

Sitemap: https://docs.example.com/sitemap.xml
```

For versioned docs (`/v1/`, `/v2/`):

- Only the **latest stable** version belongs in the sitemap by default.
- Older versions: `<meta name="robots" content="noindex">` on each page, and exclude from sitemap.
- Self-canonical each version's pages — never canonical from `/v1/foo` to `/v2/foo`.

## 5.7 Staging and preview environments

```text
User-agent: *
Disallow: /
```

But also enforce at the edge with HTTP basic auth or `X-Robots-Tag: noindex` header. `robots.txt` alone is fragile; the file can be ignored or cached.

The most expensive incident in this skill: shipping `Disallow: /` to production. Guard against it:

- Different `robots.txt` per environment.
- A CI smoke test that fails the deploy if production `robots.txt` contains `Disallow: /`.
- Search Console alert on indexed-page count drop.
