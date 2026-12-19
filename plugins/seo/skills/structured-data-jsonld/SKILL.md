---
description: Structured data via JSON-LD — the Google-preferred format for Article, Product, Organization, Person, BreadcrumbList, FAQPage, HowTo, Recipe, Event, LocalBusiness, VideoObject, Course, JobPosting, SoftwareApplication, and Dataset. Includes @graph for multi-entity pages, framework integration (Astro/Nuxt/Next), id-based entity linking, dynamic per-page generation, validation, mismatch prevention, and a complete checklist for rich-result eligibility. Use when adding or auditing JSON-LD on a page.
---

# Structured data with JSON-LD — the Google-preferred format

JSON-LD is Google's preferred format for structured data. Unlike inline Microdata (covered by `html5-microdata`), JSON-LD lives in a single `<script type="application/ld+json">` block, separated from the rendered DOM. That separation is its strength — markup refactors don't break it — and its weakness — the JSON can drift from what the user sees.

This skill covers JSON-LD authoring: type recipes, multi-entity graphs with `@id`, framework integration, dynamic generation, validation, and the patterns that pass Google's Rich Results Test.

For the Microdata equivalent see `html5-microdata`. For the markup-level meta tags that pair with structured data see `meta-tags`. This skill is the **JSON-LD layer**.

---

## 1. Why JSON-LD won

| Criterion | JSON-LD | Microdata | RDFa |
| ----------- | --------- | ----------- | ------ |
| Google preferred | ✅ | ✅ supported | ✅ supported |
| DOM-coupled | No — in `<script>` | Yes — inline attributes | Yes — inline attributes |
| Refactor-safe | ✅ | Brittle | Brittle |
| SPA / hydration safe | ✅ — static script tag | Risky | Risky |
| Nested entity verbosity | Low — JSON objects | High — attribute soup | High |
| Drift from visible content | High — separate source | Low — same DOM | Low |
| Framework-native support | ✅ (every meta lib) | Manual | Manual |

The trade-off: JSON-LD is a **second source of truth**. The price for refactor safety is the discipline of keeping JSON facts in sync with visible facts.

---

## 2. The basic shape

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "What is INP?",
  "datePublished": "2026-04-12T09:00:00Z",
  "dateModified": "2026-05-06T14:30:00Z",
  "author": {
    "@type": "Person",
    "name": "Jane Doe",
    "url": "https://example.com/authors/jane-doe"
  }
}
</script>
```

### Rules

- **`@context`** is required. `https://schema.org` covers all standard types.
- **`@type`** declares the entity's type.
- **JSON must be valid** — no trailing commas, no comments, no JS-style single quotes.
- **One `<script type="application/ld+json">` per logical entity**, or one combined `@graph` (sections 4 and 5).
- **Place in `<head>` or anywhere in `<body>`.** `<head>` is canonical; `<body>` is fine for components that own their own structured data.
- **Server-render it.** Don't inject JSON-LD only after JS hydration — Googlebot may see the page before hydration runs.

---

## 3. Type-by-type recipes

Full rules and examples: [`references/type-by-type-recipes.md`](references/type-by-type-recipes.md). Read it when the task touches this area.

Covers: 3.1 Article; 3.2 NewsArticle / BlogPosting; 3.3 Product; 3.4 Organization (site-wide); 3.5 WebSite (with SearchAction); 3.6 Person (author profile); 3.7 BreadcrumbList; 3.8 FAQPage; 3.9 HowTo; 3.10 Recipe; 3.11 Event; 3.12 LocalBusiness; 3.13 VideoObject; 3.14 Course; 3.15 JobPosting; 3.16 SoftwareApplication; 3.17 Dataset.

---

## 4. `@id` — entity references across the page and site

When a page describes multiple entities that reference each other (an Article whose `author` is a Person whose `worksFor` is an Organization), inline-nesting each entity bloats the JSON. Use `@id` to declare each entity once and reference by ID.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "Example",
      "url": "https://example.com/",
      "logo": "https://example.com/logo.png"
    },
    {
      "@type": "Person",
      "@id": "https://example.com/authors/jane-doe#person",
      "name": "Jane Doe",
      "url": "https://example.com/authors/jane-doe",
      "worksFor": { "@id": "https://example.com/#organization" }
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Example",
      "publisher": { "@id": "https://example.com/#organization" }
    },
    {
      "@type": "WebPage",
      "@id": "https://example.com/blog/inp-guide#webpage",
      "url": "https://example.com/blog/inp-guide",
      "name": "What is INP?",
      "isPartOf": { "@id": "https://example.com/#website" },
      "primaryImageOfPage": { "@id": "https://example.com/blog/inp-guide#image" }
    },
    {
      "@type": "ImageObject",
      "@id": "https://example.com/blog/inp-guide#image",
      "url": "https://example.com/og/inp-guide.png",
      "width": 1200,
      "height": 630
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://example.com/blog/inp-guide#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
        { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://example.com/blog" },
        { "@type": "ListItem", "position": 3, "name": "What is INP?" }
      ]
    },
    {
      "@type": "Article",
      "@id": "https://example.com/blog/inp-guide#article",
      "isPartOf": { "@id": "https://example.com/blog/inp-guide#webpage" },
      "mainEntityOfPage": { "@id": "https://example.com/blog/inp-guide#webpage" },
      "headline": "What is INP?",
      "image": { "@id": "https://example.com/blog/inp-guide#image" },
      "datePublished": "2026-04-12T09:00:00Z",
      "dateModified": "2026-05-06T14:30:00Z",
      "author": { "@id": "https://example.com/authors/jane-doe#person" },
      "publisher": { "@id": "https://example.com/#organization" }
    }
  ]
}
</script>
```

### Rules for `@id`

- **`@id` is a URL or URN** — globally unique, dereferenceable when possible.
- **Site-wide entities** (Organization, WebSite) get a stable site-rooted `@id`: `https://example.com/#organization`.
- **Per-page entities** include the page URL plus a fragment: `https://example.com/blog/inp-guide#article`.
- **Reference by `{ "@id": "…" }`** — no need to re-declare the full entity.
- **`@graph` wraps the array of entities** under one `@context`. Use it whenever a page declares 3+ entities; cleaner than 3+ separate `<script>` tags.

---

## 5. `@graph` vs multiple `<script>` tags

Two ways to ship multiple entities on one page:

### Option A — single `@graph`

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@graph": [ … ] }
</script>
```

One block. One context. Cross-references via `@id` are local. Cleaner for pages with related entities.

### Option B — multiple scripts

```html
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article", …}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList", …}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage", …}</script>
```

Multiple blocks. Each is a standalone entity. No cross-references needed if the entities are truly independent.

### When to use which

- **`@graph`** when entities reference each other (Article → author → Organization).
- **Separate scripts** when entities are independent (Article + FAQPage + BreadcrumbList that don't share references).
- **Mix** if a section of the page (e.g. a footer-injected Organization block from a CMS) is generated separately from the article.

Google parses both equivalently.

---

## 6. Framework integration

Full rules and examples: [`references/framework-integration.md`](references/framework-integration.md). Read it when the task touches this area.

Covers: 6.1 Astro; 6.2 Nuxt; 6.3 Next.js (App Router); 6.4 Static HTML.

---

## 7. Dynamic per-page generation

A typed builder beats hand-written JSON for any non-trivial site.

### Pattern — typed builder

```ts
// lib/jsonld.ts
import type { Article, Person } from 'schema-dts';

export function articleJsonLd(input: {
  url: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  images: string[];
  author: { name: string; url: string };
}): Article {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    image: input.images,
    datePublished: input.publishedAt,
    dateModified: input.updatedAt,
    author: { '@type': 'Person', name: input.author.name, url: input.author.url },
    publisher: {
      '@type': 'Organization',
      name: 'Example',
      logo: { '@type': 'ImageObject', url: 'https://example.com/logo.png' }
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': input.url }
  };
}
```

`schema-dts` (npm) provides full TypeScript types for Schema.org. Use it.

### Avoid hand-written JSON in templates

Repeated literal JSON blocks inevitably drift. Centralize into a builder per type.

---

## 8. Mismatch prevention — JSON must match visible content

Google explicitly states that structured data must reflect the visible page. Mismatches disqualify rich results and risk a manual action.

### Sources of drift

- Article publishes; engineer hardcodes `datePublished` in template; never updates.
- Product price changes in CMS but JSON-LD generator caches the old price.
- Aggregate rating displayed as 4.7 stars; JSON-LD says 4.9.
- FAQ added in JSON-LD without adding the question/answer to the page body.
- Author byline shows "Jane Doe"; JSON-LD `author.name` says "Editorial team".

### Defense

- **One source of truth per fact.** Visible price → CMS field → both the visible UI and the JSON-LD builder read from the same field.
- **Snapshot tests.** A test that loads each page type, extracts JSON-LD and visible facts, and diffs them. Fail the build on disagreement.
- **CI rule**: never hardcode prices, dates, or ratings in templates.
- **Per-PR check**: when a CMS field changes, the JSON-LD output diff is visible.

```bash
# Example snapshot extractor
node -e '
  const { JSDOM } = require("jsdom");
  const html = require("fs").readFileSync(process.argv[2], "utf8");
  const dom = new JSDOM(html);
  const blocks = dom.window.document.querySelectorAll(\"script[type=\\\"application/ld+json\\\"]\");
  for (const b of blocks) console.log(JSON.parse(b.textContent));
' page.html
```

---

## 9. JSON-LD + Microdata together

If both formats ship on the same page (legacy templates + new JSON-LD):

- **Pick one as the source of truth per fact.** JSON-LD typically wins because it's centralized.
- **Don't ship contradictory data.** Engines pick the conservative option (drop the entity).
- **Long-term goal**: migrate fully to JSON-LD; phase out the inline Microdata as templates are touched.

---

## 10. Anti-patterns — never ship

- ❌ Invalid JSON (trailing commas, single quotes, comments).
- ❌ Hidden facts that aren't visible on the page (especially aggregate ratings, FAQ entries).
- ❌ Visible price `$129`; JSON-LD price `99`. Mismatch.
- ❌ FAQ in JSON-LD that doesn't appear in the page body.
- ❌ `dateModified` hardcoded in a template, never updated.
- ❌ JSON-LD only injected after JS hydration (Googlebot may miss it).
- ❌ Multiple entities of the same type that should have been one (`Organization` declared on every page with different content).
- ❌ Generic `Article` when a more specific type exists (`NewsArticle`, `BlogPosting`).
- ❌ Generic `Place` for a business that should be `LocalBusiness` (or a subtype).
- ❌ Wrong duration / date formats. Use ISO 8601 (`PT30M`, `2026-04-12T09:00:00Z`).
- ❌ `aggregateRating` without a visible rating UI.
- ❌ `Review` blocks fabricated to inflate apparent ratings.
- ❌ JSON-LD `image` as a string when an array is expected (Article/Recipe/Product expect 1×1, 4×3, 16×9 variants).
- ❌ `@id` collisions — two entities with the same `@id` referring to different things.
- ❌ Forgetting to `JSON.stringify` and shipping `[object Object]`.
- ❌ JSX rendering JSON-LD without `dangerouslySetInnerHTML` (HTML entities mangle the JSON).
- ❌ `set:html` missing on the Astro script tag — Astro otherwise escapes the JSON content.
- ❌ JSON-LD that the Rich Results Test passes but contradicts the page anyway.
- ❌ Adding JSON-LD without testing in Rich Results Test.
- ❌ Same JSON-LD on every page (e.g. the homepage Article schema cloned to all routes).

---

## 11. Validation checklist

### Validity

- [ ] JSON parses (no trailing commas, single quotes, comments).
- [ ] `@context` set to `https://schema.org`.
- [ ] Each entity has a valid `@type`.
- [ ] Server-rendered, not client-only injected.
- [ ] No HTML escaping of the JSON content.

### Coverage by page type

- [ ] Article pages: `Article` (or subtype) + `BreadcrumbList` + (optional) `FAQPage`.
- [ ] Product pages: `Product` with `offers`, `aggregateRating` (if reviews exist), `review` (sample).
- [ ] Author profiles: `Person` with `sameAs`.
- [ ] Site-wide: `Organization` + `WebSite` (`SearchAction` optional; it no longer triggers a Google feature).
- [ ] Local business: most-specific `LocalBusiness` subtype with `address`, `geo`, `telephone`, `openingHoursSpecification`, `priceRange`.
- [ ] Recipes: `Recipe` with `recipeIngredient`, `recipeInstructions`, durations, image array.
- [ ] Events: `Event` with `startDate`, `location`, `eventStatus`, `eventAttendanceMode`, `offers`.
- [ ] Job listings: `JobPosting` with `validThrough`.

### Consistency

- [ ] Every structured value matches its visible counterpart (price, currency, availability, rating, review count, dates, author, FAQ Q&A).
- [ ] No facts that exist only in JSON-LD.
- [ ] If Microdata also present, no conflicts.

### Identity

- [ ] Site-wide `Organization` and `WebSite` declared once with stable `@id`.
- [ ] Per-page entities use `@id` with page-URL fragment (`#article`, `#breadcrumb`, `#image`).
- [ ] References to other entities use `{ "@id": "…" }` form.

### Rich-result eligibility

Google adds, restricts and retires rich-result features regularly (the `HowTo` and `FAQPage` changes are examples). Before you promise or report rich-result eligibility, check the feature's current page in Google Search Central's structured data gallery for its status and required properties; the type recipes above stay valid Schema.org either way.

- [ ] Rich Results Test passes for every page type that ships eligible markup.
- [ ] Image arrays provided in 1:1, 4:3, 16:9 where Google requires.
- [ ] Required properties for the targeted rich result feature all present.

### Framework / SSR

- [ ] JSON-LD appears in server-rendered HTML.
- [ ] Astro: `set:html` used on the script tag.
- [ ] React/Next: `dangerouslySetInnerHTML` used.
- [ ] Vue/Nuxt: `innerHTML` (not `textContent`) used.
- [ ] Type-safe builder in use; no hand-written JSON in templates.

### Severity guide

- `high` — invalid JSON, hidden facts, mismatched price/rating/availability, JSON-LD client-only injected, missing required properties for a targeted rich result.
- `medium` — generic types where specific exists, image array missing required aspect ratios, `dateModified` hardcoded / stale, multiple sources of truth.
- `low` — sub-optimal `@id` strategy, missing optional fields (`sameAs`, `description`), hand-written JSON instead of typed builder.

---

## 12. Validation tools and commands

```bash
# Google Rich Results Test (per page)
# https://search.google.com/test/rich-results

# Schema.org Markup Validator (no Google constraints)
# https://validator.schema.org/

# Extract JSON-LD from a page
curl -s "$URL" \
  | grep -oP '<script[^>]*type="application/ld\+json"[^>]*>[^<]+</script>' \
  | sed -E 's#<script[^>]*>##; s#</script>##'

# Validate JSON
curl -s "$URL" \
  | grep -oP '<script[^>]*type="application/ld\+json"[^>]*>[^<]+</script>' \
  | sed -E 's#<script[^>]*>##; s#</script>##' \
  | jq .

# Use python extruct
python3 -c '
import sys, extruct, json
data = extruct.extract(sys.stdin.read(), syntaxes=["json-ld"])
print(json.dumps(data, indent=2))
' < page.html

# Diff visible facts vs JSON-LD facts (snapshot test)
# Wire to your test framework; pseudo:
node tests/structured-data-snapshot.js https://example.com/blog/inp-guide
```

### Tools

- **Google Rich Results Test** — primary test for rich-result eligibility.
- **Schema.org Markup Validator** — no Google constraints, broader vocabulary check.
- **`schema-dts` (npm)** — TypeScript types for every Schema.org type.
- **`structured-data-testing-tool` (npm)** — programmatic validation against custom rules.
- **Search Console → Enhancements** — per-type indexed counts and errors.
- **Yoast structured-data block validators** — useful baseline if using WordPress.

---

## 13. Output format

When asked to **generate** JSON-LD, return:

1. The complete `<script type="application/ld+json">` block(s) for the requested entities, using the right Schema.org type and the patterns from section 3.
2. A note on which properties are required vs recommended for the targeted rich result feature.
3. Open questions for any field that needs project input (canonical URL, author URL, image variants, organization @id).
4. A pointer to test the URL in the Rich Results Test.

When asked to **audit** existing JSON-LD, return:

```text
# JSON-LD Audit — <URL or template>

## Summary
- Entities detected: <count by type>
- @graph used: <yes/no>
- @id strategy: <consistent/missing>
- Visible/structured mismatches: <count>
- Missing required properties: <count by type>
- Rich Results Test: <pass/fail per type>
- SSR coverage: <yes/no>
- Overall: <PASS | NEEDS WORK | FAIL>

## Findings
**[HIGH]** <entity / property> — <issue> — <recommended fix>
**[MEDIUM]** ...
**[LOW]** ...

## Recommended fix order
1. ...
```

Then ask which fixes to apply: all, one severity tier, or single findings. Apply every approved fix with targeted edits, without asking again per fix. Report anything else you notice as a follow-up instead of fixing it. Afterwards re-run the affected checks and update the summary.
