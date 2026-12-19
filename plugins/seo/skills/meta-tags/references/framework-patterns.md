# Meta tags — the complete `<head>` for SEO, social, and AI: Framework patterns

Reference for the `meta-tags` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- 16.1 Astro — `src/components/SeoHead.astro`
- 16.2 Nuxt 3 — `useSeoMeta`
- 16.3 Next.js (App Router) — `generateMetadata`

## 16.1 Astro — `src/components/SeoHead.astro`

```astro
---
interface Props {
  title: string;
  description: string;
  canonical: string;
  image?: string;
  type?: 'website' | 'article' | 'product' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  noindex?: boolean;
}

const {
  title,
  description,
  canonical,
  image = 'https://example.com/og/default.png',
  type = 'website',
  publishedTime,
  modifiedTime,
  author,
  noindex = false,
} = Astro.props;

const fullTitle = `${title} | Example`;
const robots = noindex
  ? 'noindex,follow'
  : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1';
---

<title>{fullTitle}</title>
<meta name="description" content={description} />
<link rel="canonical" href={canonical} />
<meta name="robots" content={robots} />

<meta property="og:type" content={type} />
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:url" content={canonical} />
<meta property="og:site_name" content="Example" />
<meta property="og:locale" content="en_US" />
<meta property="og:image" content={image} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content={title} />

{publishedTime && <meta property="article:published_time" content={publishedTime} />}
{modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
{author && <meta property="article:author" content={author} />}

<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content="@example" />
<meta name="twitter:title" content={title} />
<meta name="twitter:description" content={description} />
<meta name="twitter:image" content={image} />
```

## 16.2 Nuxt 3 — `useSeoMeta`

```ts
useSeoMeta({
  title: () => `${article.title} | Example`,
  description: () => article.description,
  ogType: 'article',
  ogTitle: () => article.title,
  ogDescription: () => article.description,
  ogUrl: () => `https://example.com${route.path}`,
  ogImage: () => article.ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => article.title,
  ogLocale: 'en_US',
  twitterCard: 'summary_large_image',
  twitterSite: '@example',
  twitterCreator: () => article.authorTwitter,
  articlePublishedTime: () => article.publishedAt,
  articleModifiedTime: () => article.updatedAt,
  articleAuthor: () => article.authorUrl,
  robots: 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1',
});

useHead({
  link: [
    { rel: 'canonical', href: `https://example.com${route.path}` },
  ],
});
```

## 16.3 Next.js (App Router) — `generateMetadata`

```ts
export async function generateMetadata({ params }): Promise<Metadata> {
  const article = await getArticle(params.slug);
  const url = `https://example.com/blog/${params.slug}`;

  return {
    title: `${article.title} | Example`,
    description: article.description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: 'article',
      url,
      title: article.title,
      description: article.description,
      siteName: 'Example',
      locale: 'en_US',
      images: [{ url: article.ogImage, width: 1200, height: 630, alt: article.title }],
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.authorUrl],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@example',
      creator: article.authorTwitter,
      title: article.title,
      description: article.description,
      images: [article.ogImage],
    },
  };
}
```
