# Structured data with JSON-LD — the Google-preferred format: Framework integration

Reference for the `structured-data-jsonld` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 6.1 Astro
- 6.2 Nuxt
- 6.3 Next.js (App Router)
- 6.4 Static HTML

## 6.1 Astro

```astro
---
const { article } = Astro.props;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: article.title,
  datePublished: article.publishedAt,
  dateModified: article.updatedAt,
  image: article.images,
  author: {
    "@type": "Person",
    name: article.author.name,
    url: `https://example.com/authors/${article.author.slug}`
  },
  publisher: {
    "@type": "Organization",
    name: "Example",
    logo: {
      "@type": "ImageObject",
      url: "https://example.com/logo.png"
    }
  },
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": `https://example.com/blog/${article.slug}`
  }
};
---

<script type="application/ld+json" set:html={JSON.stringify(jsonLd)}></script>
```

`set:html` is critical — without it Astro escapes the JSON.

## 6.2 Nuxt

```ts
// composables/useArticleJsonLd.ts
export function useArticleJsonLd(article: Article) {
  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          image: article.images,
          author: {
            '@type': 'Person',
            name: article.author.name,
            url: `https://example.com/authors/${article.author.slug}`
          },
          publisher: {
            '@type': 'Organization',
            name: 'Example',
            logo: {
              '@type': 'ImageObject',
              url: 'https://example.com/logo.png'
            }
          }
        })
      }
    ]
  });
}
```

Or use `@nuxtjs/seo` / `nuxt-schema-org` for typed builders.

## 6.3 Next.js (App Router)

```tsx
// app/blog/[slug]/page.tsx
export default async function Page({ params }) {
  const article = await getArticle(params.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    image: article.images,
    author: {
      '@type': 'Person',
      name: article.author.name
    },
    publisher: {
      '@type': 'Organization',
      name: 'Example'
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article>…</article>
    </>
  );
}
```

`dangerouslySetInnerHTML` is the safe pattern here — JSON-LD must not be JSX-escaped.

## 6.4 Static HTML

Just write the `<script>` tag.
