# Structured data with JSON-LD — the Google-preferred format: Type-by-type recipes

Reference for the `structured-data-jsonld` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 3.1 Article
- 3.2 NewsArticle / BlogPosting
- 3.3 Product
- 3.4 Organization (site-wide)
- 3.5 WebSite (with SearchAction)
- 3.6 Person (author profile)
- 3.7 BreadcrumbList
- 3.8 FAQPage
- 3.9 HowTo
- 3.10 Recipe
- 3.11 Event
- 3.12 LocalBusiness
- 3.13 VideoObject
- 3.14 Course
- 3.15 JobPosting
- 3.16 SoftwareApplication
- 3.17 Dataset

## 3.1 Article

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "What is INP and how do I optimize it?",
  "description": "INP measures how fast a page responds to clicks and taps. Learn the 200 ms threshold, common causes, and concrete fixes.",
  "image": [
    "https://example.com/images/inp-1x1.jpg",
    "https://example.com/images/inp-4x3.jpg",
    "https://example.com/images/inp-16x9.jpg"
  ],
  "datePublished": "2026-04-12T09:00:00Z",
  "dateModified": "2026-05-06T14:30:00Z",
  "author": {
    "@type": "Person",
    "name": "Jane Doe",
    "url": "https://example.com/authors/jane-doe"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Example",
    "logo": {
      "@type": "ImageObject",
      "url": "https://example.com/logo.png",
      "width": 600,
      "height": 60
    }
  },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://example.com/blog/inp-guide"
  }
}
</script>
```

**Required for rich results**: `headline`, `image` (1:1, 4:3, 16:9), `datePublished`, `author`. Add `dateModified` whenever the article is meaningfully edited.

## 3.2 NewsArticle / BlogPosting

Subtypes of `Article`. Use the most specific:

- `NewsArticle` — journalism with a publication date and reporter byline.
- `BlogPosting` — blog post.
- `Article` — generic fallback.

The schema is identical except for the `@type`.

## 3.3 Product

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Acme Pro Mouse",
  "image": [
    "https://example.com/products/acme-pro-mouse-1x1.jpg",
    "https://example.com/products/acme-pro-mouse-4x3.jpg",
    "https://example.com/products/acme-pro-mouse-16x9.jpg"
  ],
  "description": "240 Hz polling, 95-hour battery, ergonomic shell.",
  "sku": "ACM-MS-PRO-001",
  "gtin13": "0123456789012",
  "brand": {
    "@type": "Brand",
    "name": "Acme"
  },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/products/acme-pro-mouse",
    "priceCurrency": "USD",
    "price": "129.00",
    "priceValidUntil": "2026-12-31",
    "availability": "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition",
    "seller": {
      "@type": "Organization",
      "name": "Example"
    }
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.7",
    "reviewCount": "312",
    "bestRating": "5",
    "worstRating": "1"
  },
  "review": [
    {
      "@type": "Review",
      "author": { "@type": "Person", "name": "Sam K." },
      "datePublished": "2026-04-15",
      "reviewRating": { "@type": "Rating", "ratingValue": "5" },
      "reviewBody": "Most comfortable mouse I've used."
    }
  ]
}
</script>
```

**Critical**: visible price, currency, and availability **must match** the JSON. Mismatches disqualify the product from rich results and can earn a manual action.

## 3.4 Organization (site-wide)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://example.com/#organization",
  "name": "Example",
  "url": "https://example.com/",
  "logo": {
    "@type": "ImageObject",
    "url": "https://example.com/logo.png",
    "width": 600,
    "height": 60
  },
  "sameAs": [
    "https://www.linkedin.com/company/example",
    "https://github.com/example",
    "https://x.com/example"
  ],
  "contactPoint": [
    {
      "@type": "ContactPoint",
      "telephone": "+1-555-123-4567",
      "contactType": "customer support",
      "email": "support@example.com",
      "areaServed": "US",
      "availableLanguage": ["English"]
    }
  ]
}
</script>
```

Place once site-wide (e.g. in the layout's `<head>`) with a stable `@id`. Other entities reference it.

## 3.5 WebSite (with SearchAction)

Declares the site entity that other entities reference via `publisher` and `isPartOf`. Google retired the Sitelinks search box in late 2024, so the `potentialAction` / `SearchAction` block no longer earns a search-results feature; it is harmless to keep and still describes the site's search for other consumers.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://example.com/#website",
  "url": "https://example.com/",
  "name": "Example",
  "publisher": { "@id": "https://example.com/#organization" },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://example.com/search?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
}
</script>
```

## 3.6 Person (author profile)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://example.com/authors/jane-doe#person",
  "name": "Jane Doe",
  "jobTitle": "Senior Performance Engineer",
  "url": "https://example.com/authors/jane-doe",
  "image": "https://example.com/authors/jane-doe.jpg",
  "description": "Performance engineer working on Core Web Vitals.",
  "worksFor": { "@id": "https://example.com/#organization" },
  "sameAs": [
    "https://www.linkedin.com/in/janedoe",
    "https://github.com/janedoe",
    "https://orcid.org/0000-0000-0000-0000"
  ]
}
</script>
```

## 3.7 BreadcrumbList

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://example.com/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Blog",
      "item": "https://example.com/blog"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "What is INP?"
    }
  ]
}
</script>
```

The last item omits `item` (or includes the current URL — both are accepted). Always include `position` starting at 1.

## 3.8 FAQPage

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is a good INP score?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A good INP is 200 ms or less at the 75th percentile, measured in the field."
      }
    },
    {
      "@type": "Question",
      "name": "Did INP replace First Input Delay?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. INP replaced FID as a Core Web Vital in March 2024."
      }
    }
  ]
}
</script>
```

**Important**: The questions and answers in the JSON-LD **must exist verbatim in the visible page body**. Hidden FAQ-only-in-schema risks a manual action.

## 3.9 HowTo

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to set up Lighthouse CI",
  "description": "Install and configure Lighthouse CI to run on every pull request.",
  "totalTime": "PT15M",
  "tool": [
    { "@type": "HowToTool", "name": "Node.js" },
    { "@type": "HowToTool", "name": "pnpm" }
  ],
  "step": [
    {
      "@type": "HowToStep",
      "name": "Install the CLI",
      "text": "Run pnpm add -D @lhci/cli at the repo root.",
      "url": "https://example.com/blog/lhci-setup#install"
    },
    {
      "@type": "HowToStep",
      "name": "Create the config",
      "text": "Create lighthouserc.cjs with assertions for the page types you care about.",
      "url": "https://example.com/blog/lhci-setup#config"
    },
    {
      "@type": "HowToStep",
      "name": "Wire to CI",
      "text": "Add pnpm lhci autorun to the CI workflow after the build step.",
      "url": "https://example.com/blog/lhci-setup#ci"
    }
  ]
}
</script>
```

**Note**: Google deprecated the `HowTo` rich result for non-recipe content (May 2024). The schema is still valid and useful for AI search; it just won't appear as a rich result in standard search.

## 3.10 Recipe

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": "Sourdough loaf",
  "image": [
    "https://example.com/recipes/sourdough-1x1.jpg",
    "https://example.com/recipes/sourdough-4x3.jpg",
    "https://example.com/recipes/sourdough-16x9.jpg"
  ],
  "author": { "@type": "Person", "name": "Jane Doe" },
  "datePublished": "2026-04-12",
  "description": "A simple country sourdough.",
  "prepTime": "PT30M",
  "cookTime": "PT45M",
  "totalTime": "PT24H",
  "recipeYield": "1 loaf",
  "recipeCategory": "Bread",
  "recipeCuisine": "European",
  "nutrition": {
    "@type": "NutritionInformation",
    "calories": "220 calories"
  },
  "recipeIngredient": [
    "500 g bread flour",
    "350 g water",
    "100 g active starter",
    "10 g salt"
  ],
  "recipeInstructions": [
    {
      "@type": "HowToStep",
      "name": "Mix",
      "text": "Mix flour and water; rest 30 min."
    },
    {
      "@type": "HowToStep",
      "name": "Bulk ferment",
      "text": "Add starter and salt; bulk ferment 4 h."
    },
    {
      "@type": "HowToStep",
      "name": "Cold proof",
      "text": "Shape, cold proof overnight."
    },
    {
      "@type": "HowToStep",
      "name": "Bake",
      "text": "Bake at 250 °C for 45 min."
    }
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "42"
  }
}
</script>
```

Durations use **ISO 8601 duration format** (`PT30M`, `PT24H`).

## 3.11 Event

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Performance Summit 2026",
  "description": "A one-day conference on web performance.",
  "image": "https://example.com/events/perf-summit-2026.jpg",
  "startDate": "2026-09-15T09:00-07:00",
  "endDate":   "2026-09-15T17:00-07:00",
  "eventStatus": "https://schema.org/EventScheduled",
  "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
  "location": {
    "@type": "Place",
    "name": "Moscone West",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "800 Howard St",
      "addressLocality": "San Francisco",
      "addressRegion": "CA",
      "postalCode": "94103",
      "addressCountry": "US"
    }
  },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/summit/tickets",
    "price": "399",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock",
    "validFrom": "2026-04-01T00:00-07:00"
  },
  "organizer": {
    "@type": "Organization",
    "name": "Example",
    "url": "https://example.com/"
  },
  "performer": [
    { "@type": "Person", "name": "Jane Doe" }
  ]
}
</script>
```

`startDate` / `endDate` use ISO 8601 with timezone offset.

## 3.12 LocalBusiness

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": "https://example.com/#restaurant",
  "name": "Acme Bistro",
  "image": "https://example.com/photos/exterior.jpg",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "123 Main St",
    "addressLocality": "San Francisco",
    "addressRegion": "CA",
    "postalCode": "94105",
    "addressCountry": "US"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "telephone": "+1-555-123-4567",
  "url": "https://example.com/",
  "priceRange": "$$",
  "servesCuisine": "French",
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      "opens": "17:00",
      "closes": "22:00"
    }
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.6",
    "reviewCount": "128"
  }
}
</script>
```

Use the most specific subtype of `LocalBusiness` (`Restaurant`, `MedicalClinic`, `AutoRepair`, `Bakery`, `Hotel`, …) — Google parses the type for category-specific features.

## 3.13 VideoObject

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "What is INP?",
  "description": "A 4-minute walkthrough of INP, its threshold, and three concrete fixes.",
  "thumbnailUrl": [
    "https://example.com/videos/inp-1x1.jpg",
    "https://example.com/videos/inp-4x3.jpg",
    "https://example.com/videos/inp-16x9.jpg"
  ],
  "uploadDate": "2026-05-06T09:00:00Z",
  "duration": "PT4M",
  "contentUrl": "https://example.com/videos/inp.mp4",
  "embedUrl": "https://example.com/videos/inp/embed",
  "transcript": "https://example.com/videos/inp/transcript",
  "publisher": { "@id": "https://example.com/#organization" }
}
</script>
```

## 3.14 Course

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Course",
  "name": "Web Performance Foundations",
  "description": "An eight-week course covering Core Web Vitals, image optimization, and JavaScript performance.",
  "provider": {
    "@type": "Organization",
    "name": "Example",
    "sameAs": "https://example.com/"
  },
  "courseCode": "PERF-101",
  "educationalLevel": "Intermediate"
}
</script>
```

## 3.15 JobPosting

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "JobPosting",
  "title": "Senior Performance Engineer",
  "description": "Own Core Web Vitals across the product. Lead measurement, budget enforcement, and per-team enablement.",
  "datePosted": "2026-05-01",
  "validThrough": "2026-06-30",
  "employmentType": "FULL_TIME",
  "hiringOrganization": { "@id": "https://example.com/#organization" },
  "jobLocation": {
    "@type": "Place",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "San Francisco",
      "addressRegion": "CA",
      "postalCode": "94105",
      "addressCountry": "US"
    }
  },
  "baseSalary": {
    "@type": "MonetaryAmount",
    "currency": "USD",
    "value": {
      "@type": "QuantitativeValue",
      "minValue": 180000,
      "maxValue": 230000,
      "unitText": "YEAR"
    }
  }
}
</script>
```

## 3.16 SoftwareApplication

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Example Lighthouse Reporter",
  "applicationCategory": "DeveloperApplication",
  "operatingSystem": "Linux, macOS, Windows",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.5",
    "reviewCount": "87"
  }
}
</script>
```

## 3.17 Dataset

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Dataset",
  "name": "Core Web Vitals — top 10k sites — Q2 2026",
  "description": "LCP, INP, and CLS at the 75th percentile for the 10,000 most-visited origins in CrUX.",
  "url": "https://example.com/datasets/cwv-q2-2026",
  "license": "https://creativecommons.org/licenses/by/4.0/",
  "creator": { "@id": "https://example.com/#organization" },
  "distribution": [
    {
      "@type": "DataDownload",
      "encodingFormat": "text/csv",
      "contentUrl": "https://example.com/datasets/cwv-q2-2026.csv"
    },
    {
      "@type": "DataDownload",
      "encodingFormat": "application/json",
      "contentUrl": "https://example.com/datasets/cwv-q2-2026.json"
    }
  ],
  "temporalCoverage": "2026-04-01/2026-06-30"
}
</script>
```
