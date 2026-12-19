# Meta tags — the complete `<head>` for SEO, social, and AI: Per-page-type templates

Reference for the `meta-tags` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 15.1 Homepage
- 15.2 Article
- 15.3 Product
- 15.4 Category / archive
- 15.5 Internal search results
- 15.6 404
- 15.7 Author profile

## 15.1 Homepage

```html
<title>Example — Sub-200 ms web performance for content sites</title>
<meta name="description" content="Example helps content publishers ship sub-200 ms INP and pass Core Web Vitals on every page. Audits, monitoring, and concrete fixes for React, Vue, and Astro stacks.">

<link rel="canonical" href="https://example.com/">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">

<meta property="og:type" content="website">
<meta property="og:title" content="Example — Sub-200 ms web performance for content sites">
<meta property="og:description" content="Audits, monitoring, and concrete fixes for Core Web Vitals.">
<meta property="og:url" content="https://example.com/">
<meta property="og:site_name" content="Example">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="https://example.com/og/home.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Example — web performance audits">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@example">
```

## 15.2 Article

```html
<title>What is INP? Core Web Vital thresholds and fixes — Example</title>
<meta name="description" content="INP measures how fast a page responds to clicks and taps. See the 200 ms threshold, common causes, and concrete fixes for React and Vue apps.">

<link rel="canonical" href="https://example.com/blog/inp-guide">

<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">

<meta property="og:type" content="article">
<meta property="og:title" content="What is INP? Core Web Vital thresholds and fixes">
<meta property="og:description" content="The 200 ms threshold, common causes, and concrete fixes for React and Vue.">
<meta property="og:url" content="https://example.com/blog/inp-guide">
<meta property="og:site_name" content="Example">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="https://example.com/og/inp-guide.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="INP — the Core Web Vital that measures interaction responsiveness">

<meta property="article:published_time" content="2026-04-12T09:00:00Z">
<meta property="article:modified_time" content="2026-05-06T14:30:00Z">
<meta property="article:author" content="https://example.com/authors/jane-doe">
<meta property="article:section" content="Performance">
<meta property="article:tag" content="Core Web Vitals">
<meta property="article:tag" content="INP">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@example">
<meta name="twitter:creator" content="@janedoe">
```

## 15.3 Product

```html
<title>Acme Pro Mouse — 240 Hz wireless ergonomic mouse | Example</title>
<meta name="description" content="The Acme Pro Mouse delivers 240 Hz polling, 95-hour battery, and a sculpted ergonomic shell. Free shipping, 30-day returns.">

<link rel="canonical" href="https://example.com/products/acme-pro-mouse">

<meta property="og:type" content="product">
<meta property="og:title" content="Acme Pro Mouse — 240 Hz wireless ergonomic mouse">
<meta property="og:description" content="240 Hz polling, 95-hour battery, ergonomic shell.">
<meta property="og:url" content="https://example.com/products/acme-pro-mouse">
<meta property="og:image" content="https://example.com/og/acme-pro-mouse.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="product:price:amount" content="129.00">
<meta property="product:price:currency" content="USD">
<meta property="product:availability" content="in stock">
```

Combine with `Product` JSON-LD (price, availability, ratings, GTIN). Meta tags alone are not enough for rich results on commerce.

## 15.4 Category / archive

```html
<title>Performance — Articles on Core Web Vitals and INP | Example</title>
<meta name="description" content="In-depth articles on Core Web Vitals, INP, LCP, CLS, and concrete fixes for content sites.">

<link rel="canonical" href="https://example.com/category/performance">
<meta name="robots" content="index,follow,max-image-preview:large">
```

For paginated archives, **self-canonical** each page.

## 15.5 Internal search results

```html
<title>Search results for "{query}" — Example</title>
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="https://example.com/search?q={query-url-encoded}">
```

`noindex,follow` is the right call — don't pollute the index with thin search pages, but let crawlers walk to linked targets.

## 15.6 404

```html
<title>Page not found — Example</title>
<meta name="robots" content="noindex,follow">
```

The HTTP status must be 404, not 200. A "soft 404" (404 page returning 200) is the most common SEO hidden failure.

## 15.7 Author profile

```html
<title>Jane Doe — Senior Performance Engineer | Example</title>
<meta name="description" content="Articles by Jane Doe on Core Web Vitals, INP, and front-end performance for React and Vue applications.">

<link rel="canonical" href="https://example.com/authors/jane-doe">
<meta property="og:type" content="profile">
<meta property="profile:first_name" content="Jane">
<meta property="profile:last_name" content="Doe">
<meta property="profile:username" content="janedoe">
```

Combine with `Person` JSON-LD and `sameAs` links to LinkedIn, GitHub, ORCID.
