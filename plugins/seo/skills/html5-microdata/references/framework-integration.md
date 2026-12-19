# HTML5 Microdata — inline structured data done right: Framework integration

Reference for the `html5-microdata` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

Microdata is plain HTML attributes — every framework supports it.

## Astro

```astro
---
const { article } = Astro.props;
---
<article itemscope itemtype="https://schema.org/Article" itemid={article.url}>
  <h1 itemprop="headline">{article.title}</h1>
  <p>By
    <span itemprop="author" itemscope itemtype="https://schema.org/Person">
      <span itemprop="name">{article.author.name}</span>
    </span>
  </p>
  <time itemprop="datePublished" datetime={article.publishedAt}>
    {formatDate(article.publishedAt)}
  </time>
</article>
```

## Vue / Nuxt

```vue
<template>
  <article itemscope itemtype="https://schema.org/Article" :itemid="article.url">
    <h1 itemprop="headline">{{ article.title }}</h1>
    <span itemprop="author" itemscope itemtype="https://schema.org/Person">
      <span itemprop="name">{{ article.author.name }}</span>
    </span>
    <time itemprop="datePublished" :datetime="article.publishedAt">
      {{ formatDate(article.publishedAt) }}
    </time>
  </article>
</template>
```

In Vue/React/Svelte, **make sure attributes survive SSR**. Hydration must not strip or re-order them. Test by viewing the rendered HTML with JavaScript disabled — the `itemscope`/`itemprop` attributes must already be in the source.

## React (JSX)

JSX accepts the attributes as-is:

```jsx
<article itemScope itemType="https://schema.org/Article" itemID={article.url}>
  <h1 itemProp="headline">{article.title}</h1>
</article>
```

Note camelCase: `itemScope`, `itemType`, `itemID`, `itemProp`, `itemRef`. JSX serializes them back to lowercase HTML.
