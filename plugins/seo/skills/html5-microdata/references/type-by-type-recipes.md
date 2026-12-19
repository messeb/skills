# HTML5 Microdata — inline structured data done right: Type-by-type recipes

Reference for the `html5-microdata` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 8.1 Article (blog post, news article)
- 8.2 Product
- 8.3 Organization (site-wide, usually in footer)
- 8.4 Person (author profile page)
- 8.5 BreadcrumbList
- 8.6 FAQPage
- 8.7 Recipe
- 8.8 Event
- 8.9 LocalBusiness

## 8.1 Article (blog post, news article)

```html
<article itemscope itemtype="https://schema.org/Article"
         itemid="https://example.com/blog/inp-guide">

  <header>
    <h1 itemprop="headline">What is INP and how do I optimize it?</h1>

    <p>
      By
      <span itemprop="author" itemscope itemtype="https://schema.org/Person"
            itemid="https://example.com/authors/jane-doe">
        <a itemprop="url" href="/authors/jane-doe"
           ><span itemprop="name">Jane Doe</span></a>
      </span>
      ·
      <time itemprop="datePublished" datetime="2026-04-12T09:00:00Z">April 12, 2026</time>
      · Updated
      <time itemprop="dateModified" datetime="2026-05-06T14:30:00Z">May 6, 2026</time>
    </p>
  </header>

  <p itemprop="description" class="lead">
    INP measures how fast a page responds to clicks and taps.
  </p>

  <figure itemprop="image" itemscope itemtype="https://schema.org/ImageObject">
    <img itemprop="url" src="https://example.com/og/inp-guide.png"
         alt="INP — the Core Web Vital that measures interaction responsiveness"
         width="1200" height="630">
    <meta itemprop="width" content="1200">
    <meta itemprop="height" content="630">
  </figure>

  <div itemprop="publisher" itemscope itemtype="https://schema.org/Organization">
    <meta itemprop="name" content="Example">
    <div itemprop="logo" itemscope itemtype="https://schema.org/ImageObject">
      <link itemprop="url" href="https://example.com/logo.png">
      <meta itemprop="width" content="600">
      <meta itemprop="height" content="60">
    </div>
  </div>

  <link itemprop="mainEntityOfPage" href="https://example.com/blog/inp-guide">

  <!-- Article body … -->
</article>
```

## 8.2 Product

```html
<div itemscope itemtype="https://schema.org/Product"
     itemid="https://example.com/products/acme-pro-mouse">

  <h1 itemprop="name">Acme Pro Mouse</h1>

  <img itemprop="image"
       src="https://example.com/products/acme-pro-mouse.jpg"
       alt="Acme Pro Mouse — sculpted ergonomic shell" width="1200" height="900">

  <p itemprop="description">240 Hz polling, 95-hour battery, ergonomic shell.</p>

  <span itemprop="brand" itemscope itemtype="https://schema.org/Brand">
    <meta itemprop="name" content="Acme">
  </span>

  <meta itemprop="sku" content="ACM-MS-PRO-001">
  <meta itemprop="gtin13" content="0123456789012">

  <div itemprop="offers" itemscope itemtype="https://schema.org/Offer">
    <span itemprop="priceCurrency" content="USD">$</span><span itemprop="price">129.00</span>
    <link itemprop="availability" href="https://schema.org/InStock">
    <link itemprop="itemCondition" href="https://schema.org/NewCondition">
    <link itemprop="url" href="https://example.com/products/acme-pro-mouse">
    <meta itemprop="priceValidUntil" content="2026-12-31">

    <div itemprop="seller" itemscope itemtype="https://schema.org/Organization">
      <meta itemprop="name" content="Example">
    </div>
  </div>

  <div itemprop="aggregateRating" itemscope itemtype="https://schema.org/AggregateRating">
    <span itemprop="ratingValue">4.7</span> out of
    <meta itemprop="bestRating" content="5">5
    based on <span itemprop="reviewCount">312</span> reviews
  </div>
</div>
```

## 8.3 Organization (site-wide, usually in footer)

```html
<footer itemscope itemtype="https://schema.org/Organization"
        itemid="https://example.com/#organization">
  <a itemprop="url" href="https://example.com/">
    <img itemprop="logo" src="https://example.com/logo.png"
         alt="Example" width="120" height="32">
    <span itemprop="name">Example</span>
  </a>

  <div itemprop="address" itemscope itemtype="https://schema.org/PostalAddress">
    <span itemprop="streetAddress">123 Main St</span>,
    <span itemprop="addressLocality">San Francisco</span>,
    <span itemprop="addressRegion">CA</span>
    <span itemprop="postalCode">94105</span>,
    <span itemprop="addressCountry">US</span>
  </div>

  <a itemprop="telephone" href="tel:+1-555-123-4567">+1 (555) 123-4567</a>
  <a itemprop="email" href="mailto:hello@example.com">hello@example.com</a>

  <link itemprop="sameAs" href="https://www.linkedin.com/company/example">
  <link itemprop="sameAs" href="https://github.com/example">
  <link itemprop="sameAs" href="https://x.com/example">
</footer>
```

## 8.4 Person (author profile page)

```html
<article itemscope itemtype="https://schema.org/Person"
         itemid="https://example.com/authors/jane-doe">

  <h1 itemprop="name">Jane Doe</h1>
  <p itemprop="jobTitle">Senior Performance Engineer</p>

  <img itemprop="image" src="/authors/jane-doe.jpg" alt="" width="240" height="240">

  <p itemprop="description">
    Jane has worked on Core Web Vitals for nine years and contributed to the
    INP specification.
  </p>

  <a itemprop="url" href="https://example.com/authors/jane-doe">Profile</a>

  <link itemprop="sameAs" href="https://www.linkedin.com/in/janedoe">
  <link itemprop="sameAs" href="https://github.com/janedoe">
  <link itemprop="sameAs" href="https://orcid.org/0000-0000-0000-0000">

  <div itemprop="worksFor" itemscope itemtype="https://schema.org/Organization">
    <meta itemprop="name" content="Example">
  </div>
</article>
```

## 8.5 BreadcrumbList

```html
<nav aria-label="Breadcrumb">
  <ol itemscope itemtype="https://schema.org/BreadcrumbList">
    <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
      <a itemprop="item" href="https://example.com/">
        <span itemprop="name">Home</span>
      </a>
      <meta itemprop="position" content="1">
    </li>
    <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
      <a itemprop="item" href="https://example.com/blog">
        <span itemprop="name">Blog</span>
      </a>
      <meta itemprop="position" content="2">
    </li>
    <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
      <span itemprop="name" aria-current="page">What is INP?</span>
      <meta itemprop="position" content="3">
    </li>
  </ol>
</nav>
```

The last item's `name` is required; the `item` URL is optional for the current page.

## 8.6 FAQPage

```html
<section itemscope itemtype="https://schema.org/FAQPage">
  <h2>FAQ</h2>

  <div itemprop="mainEntity" itemscope itemtype="https://schema.org/Question">
    <h3 itemprop="name">What is a good INP score?</h3>
    <div itemprop="acceptedAnswer" itemscope itemtype="https://schema.org/Answer">
      <div itemprop="text">
        <p>A good INP is 200 ms or less at the 75th percentile, measured in the field.</p>
      </div>
    </div>
  </div>

  <div itemprop="mainEntity" itemscope itemtype="https://schema.org/Question">
    <h3 itemprop="name">Did INP replace First Input Delay?</h3>
    <div itemprop="acceptedAnswer" itemscope itemtype="https://schema.org/Answer">
      <div itemprop="text">
        <p>Yes. INP replaced FID as a Core Web Vital in March 2024.</p>
      </div>
    </div>
  </div>
</section>
```

## 8.7 Recipe

```html
<article itemscope itemtype="https://schema.org/Recipe">
  <h1 itemprop="name">Sourdough loaf</h1>
  <img itemprop="image" src="/recipes/sourdough.jpg" alt="" width="1200" height="800">
  <p itemprop="description">A simple country sourdough.</p>

  <span itemprop="author" itemscope itemtype="https://schema.org/Person">
    <span itemprop="name">Jane Doe</span>
  </span>

  <time itemprop="datePublished" datetime="2026-04-12">April 12, 2026</time>

  <meta itemprop="prepTime" content="PT30M">
  <meta itemprop="cookTime" content="PT45M">
  <meta itemprop="totalTime" content="PT24H">
  <meta itemprop="recipeYield" content="1 loaf">

  <span itemprop="recipeCategory">Bread</span>
  <span itemprop="recipeCuisine">European</span>

  <div itemprop="nutrition" itemscope itemtype="https://schema.org/NutritionInformation">
    <meta itemprop="calories" content="220 calories">
  </div>

  <h2>Ingredients</h2>
  <ul>
    <li itemprop="recipeIngredient">500 g bread flour</li>
    <li itemprop="recipeIngredient">350 g water</li>
    <li itemprop="recipeIngredient">100 g active starter</li>
    <li itemprop="recipeIngredient">10 g salt</li>
  </ul>

  <h2>Instructions</h2>
  <ol>
    <li itemprop="recipeInstructions">Mix flour and water; rest 30 min.</li>
    <li itemprop="recipeInstructions">Add starter and salt; bulk ferment 4 h.</li>
    <li itemprop="recipeInstructions">Shape, cold proof overnight.</li>
    <li itemprop="recipeInstructions">Bake at 250 °C for 45 min.</li>
  </ol>
</article>
```

Durations use **ISO 8601 duration format** (`PT30M`, `PT24H`).

## 8.8 Event

```html
<div itemscope itemtype="https://schema.org/Event">
  <h1 itemprop="name">Performance Summit 2026</h1>

  <time itemprop="startDate" datetime="2026-09-15T09:00:00-07:00">Sep 15, 2026, 9:00 AM PDT</time> –
  <time itemprop="endDate"   datetime="2026-09-15T17:00:00-07:00">5:00 PM PDT</time>

  <link itemprop="eventStatus" href="https://schema.org/EventScheduled">
  <link itemprop="eventAttendanceMode" href="https://schema.org/OfflineEventAttendanceMode">

  <div itemprop="location" itemscope itemtype="https://schema.org/Place">
    <span itemprop="name">Moscone West</span>
    <div itemprop="address" itemscope itemtype="https://schema.org/PostalAddress">
      <span itemprop="streetAddress">800 Howard St</span>,
      <span itemprop="addressLocality">San Francisco</span>,
      <span itemprop="addressRegion">CA</span>
      <span itemprop="postalCode">94103</span>,
      <span itemprop="addressCountry">US</span>
    </div>
  </div>

  <div itemprop="offers" itemscope itemtype="https://schema.org/Offer">
    <span itemprop="priceCurrency" content="USD">USD</span>
    <span itemprop="price">399</span>
    <link itemprop="availability" href="https://schema.org/InStock">
    <link itemprop="url" href="https://example.com/summit/tickets">
    <meta itemprop="validFrom" content="2026-04-01T00:00:00-07:00">
  </div>

  <div itemprop="organizer" itemscope itemtype="https://schema.org/Organization">
    <span itemprop="name">Example</span>
    <link itemprop="url" href="https://example.com/">
  </div>
</div>
```

## 8.9 LocalBusiness

```html
<div itemscope itemtype="https://schema.org/Restaurant"
     itemid="https://example.com/#restaurant">

  <h1 itemprop="name">Acme Bistro</h1>
  <img itemprop="image" src="/photos/exterior.jpg" alt="" width="1600" height="900">

  <div itemprop="address" itemscope itemtype="https://schema.org/PostalAddress">
    <span itemprop="streetAddress">123 Main St</span>,
    <span itemprop="addressLocality">San Francisco</span>,
    <span itemprop="addressRegion">CA</span>
    <span itemprop="postalCode">94105</span>,
    <span itemprop="addressCountry">US</span>
  </div>

  <span itemprop="geo" itemscope itemtype="https://schema.org/GeoCoordinates">
    <meta itemprop="latitude" content="37.7749">
    <meta itemprop="longitude" content="-122.4194">
  </span>

  <a itemprop="telephone" href="tel:+1-555-123-4567">+1 (555) 123-4567</a>

  <span itemprop="priceRange">$$</span>
  <span itemprop="servesCuisine">French</span>

  <meta itemprop="openingHours" content="Tu-Sa 17:00-22:00">

  <div itemprop="aggregateRating" itemscope itemtype="https://schema.org/AggregateRating">
    <span itemprop="ratingValue">4.6</span>
    (<span itemprop="reviewCount">128</span> reviews)
    <meta itemprop="bestRating" content="5">
  </div>
</div>
```

Use the most specific subtype of `LocalBusiness` (`Restaurant`, `MedicalClinic`, `AutoRepair`, …) — Google parses the type for category-specific features.
