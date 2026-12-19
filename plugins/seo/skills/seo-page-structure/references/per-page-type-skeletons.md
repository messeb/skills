# SEO page structure — semantic HTML for search and generative engines: Per-page-type skeletons

Reference for the `seo-page-structure` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 13.1 Article page
- 13.2 Product page
- 13.3 Category / archive page
- 13.4 Home page
- 13.5 404 page

## 13.1 Article page

```html
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header>...</header>

  <main id="main">
    <nav aria-label="Breadcrumb">...</nav>

    <article>
      <header>
        <h1>Page-specific topic phrased as the user's question</h1>
        <p class="byline">By <a rel="author" href="/authors/jane">Jane Doe</a> · <time datetime="2026-04-12">April 12, 2026</time></p>
      </header>

      <p class="lead">Direct-answer paragraph (40–80 words).</p>

      <section aria-labelledby="s1"><h2 id="s1">What is X?</h2>...</section>
      <section aria-labelledby="s2"><h2 id="s2">How does X work?</h2>...</section>
      <section aria-labelledby="s3"><h2 id="s3">When should I use X?</h2>...</section>
      <section aria-labelledby="faq"><h2 id="faq">FAQ</h2>...</section>

      <footer>
        <h2>About the author</h2>
        <address>...</address>
      </footer>
    </article>
  </main>

  <aside aria-label="Related articles">
    <h2>Related articles</h2>
    <ul>...</ul>
  </aside>

  <footer>...</footer>
</body>
```

## 13.2 Product page

```html
<main id="main">
  <nav aria-label="Breadcrumb">...</nav>

  <article itemscope itemtype="https://schema.org/Product">
    <h1 itemprop="name">Acme Pro Mouse</h1>

    <figure>
      <img itemprop="image" src="..." alt="..." width="1200" height="900">
    </figure>

    <p itemprop="description">…</p>

    <div itemprop="offers" itemscope itemtype="https://schema.org/Offer">
      <p>
        <span itemprop="priceCurrency" content="USD">$</span><span itemprop="price">129.00</span>
        <link itemprop="availability" href="https://schema.org/InStock">
      </p>
      <button type="button">Add to cart</button>
    </div>

    <section aria-labelledby="specs">
      <h2 id="specs">Specifications</h2>
      <table>...</table>
    </section>

    <section aria-labelledby="reviews">
      <h2 id="reviews">Reviews</h2>
      ...
    </section>
  </article>
</main>
```

## 13.3 Category / archive page

```html
<main id="main">
  <nav aria-label="Breadcrumb">...</nav>

  <header>
    <h1>Articles on Core Web Vitals</h1>
    <p>Short descriptive intro — what this archive is.</p>
  </header>

  <ol class="article-list">
    <li>
      <article>
        <h2><a href="/blog/inp-guide">What is INP?</a></h2>
        <p><time datetime="2026-04-12">April 12, 2026</time> · 8 min read</p>
        <p>Excerpt…</p>
      </article>
    </li>
    <!-- … -->
  </ol>

  <nav aria-label="Pagination">
    <a rel="prev" href="/category/perf?page=1">Previous</a>
    <a rel="next" href="/category/perf?page=3">Next</a>
  </nav>
</main>
```

Use `<ol>` for the article list — search results are sequence-dependent (relevance-ranked) even if visually unordered.

## 13.4 Home page

```html
<main id="main">
  <h1>One-line value proposition for the site</h1>

  <section aria-labelledby="features">
    <h2 id="features">What we do</h2>
    <ul>...</ul>
  </section>

  <section aria-labelledby="latest">
    <h2 id="latest">Latest articles</h2>
    <ol>...</ol>
  </section>

  <section aria-labelledby="cta">
    <h2 id="cta">Get started</h2>
    <p>...</p>
    <a href="/signup">Create an account</a>
  </section>
</main>
```

## 13.5 404 page

```html
<main id="main">
  <h1>Page not found</h1>
  <p>The page you requested no longer exists. Try one of these:</p>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/blog">Blog</a></li>
    <li><a href="/sitemap.xml">Sitemap</a></li>
  </ul>
  <form action="/search" method="get" role="search">
    <label for="q">Search</label>
    <input id="q" name="q" type="search">
    <button type="submit">Go</button>
  </form>
</main>
```

The HTTP status must be 404.
