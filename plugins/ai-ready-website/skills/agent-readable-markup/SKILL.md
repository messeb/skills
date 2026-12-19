---
description: "HTML that agents, answer engines and AI-readiness scanners read well: JSON-LD as one script block per node with its own @context and @type, content-to-markup ratio and HTML weight, trimming responsive image markup, stripping framework hydration comments from static output, semantic landmarks, question headings and short answer paragraphs, readability signals scanners measure, and when to stop optimising a score. Use when a scanner reports low content density, JSON-LD parse or type problems, heavy HTML, or poor readability, or when preparing pages to be quoted by answer engines."
---

# Agent-readable markup

Agents and scanners read the raw HTML, not the rendered page. Every byte of markup they have to skip costs tokens and lowers measured content density; every structured fact they can parse raises the chance of being quoted correctly.

## When to use

- An AI-readiness scanner or Lighthouse reports content density, JSON-LD or readability findings
- Pages carry several kilobytes of hydration markers, `srcset` lists or inline SVG per card
- JSON-LD exists as one large `@graph` and some consumers miss parts of it

Not for: choosing schema.org types and properties (see `seo:structured-data-jsonld`), article writing style (see `seo:geo-content` and `content-author:sentence-craft`).

## JSON-LD per node

A single `@graph` is valid JSON-LD, but several scanners and some answer-engine parsers read only top-level `@type` per script block. Emit one `<script type="application/ld+json">` per node, each with `@context` and `@type`, linked by `@id`:

```html
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","@id":"https://www.example.com/guides/descale-kettle#article","headline":"…","author":{"@id":"https://www.example.com/#editorial"}}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[…]}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","@id":"https://www.example.com/#editorial","name":"…"}</script>
```

Build the graph once in code, then split it with a small function (`graphBlocks(data) → data['@graph'].map(node => ({ '@context': ctx, ...node }))`). Test that every block parses and has `@context` and `@type`, and that the merged blocks equal the graph. JSON-LD is data, not script: CSP does not need hashes for it (see `ai-ready-website:inline-script-csp`).

## HTML weight and content density

Scanners compute visible text divided by HTML size. Typical ratios for content pages are 10 to 25 %. Gains, largest first:

1. **Strip framework markers from static output.** Vue, Svelte and similar leave comment markers (`<!---->`, `<!--[-->`, `<!--]-->`) in server-rendered HTML. Outside hydrated islands they are dead weight; a post-build step can remove them. Never touch them inside island elements (`<astro-island>`, elements with hydration attributes): hydration needs them.
2. **Trim image markup on cards.** Three to four `srcset` widths are enough for card images; drop `sizes` when there is no `srcset`; avoid inline SVG placeholders per card.
3. **Inline JSON only once.** Manifests and configs embedded as JSON should not repeat per component.
4. **Move repeated inline SVG icons** to a sprite (`<use href="#icon">`) or CSS.
5. **Remove unused attributes** that frameworks add (`data-v-*` duplicates, empty `class=""`).

Measure before and after (HTML bytes, visible text bytes) on the home page, a list page and an article page. Stop when the remaining gains would remove useful content, navigation or accessibility markup. A density warning on a home page with many teaser cards is normal and not worth trading away navigation for.

## Structure agents quote well

- One `main`, one `h1`, `article` around the content, `nav` and `aside` for the rest. Markdown twins and many agents select `main article`.
- Headings as questions; the paragraph after each heading answers it in the first sentence.
- A lead of one to three sentences that answers the page's question completely.
- Facts as lists or tables with units; dates as `<time datetime>`.
- Sources as a visible list with publisher and access date, and in JSON-LD (`citation`).
- Visible author or editorial attribution and an updated date.

## Readability signals

Scanners report average words per sentence and similar measures. For running text, sentences of 10 to 20 words read well and quote cleanly; a page full of very short fragments scores as choppy, very long sentences as hard. Steps, checklists and tables are short by design and should not be counted. `ai-ready-website:ai-editorial-pipeline` ships a sentence checker that applies this rule to Markdown sources.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| One big `@graph` block only | some parsers see one type, miss the rest | one block per node with `@context` and `@type` |
| JSON-LD that disagrees with visible text | answer engines distrust both | build both from the same data |
| Hydration comments in static HTML | bytes without content | strip outside islands |
| Eight `srcset` widths per card | kilobytes of URLs per teaser | three to four widths |
| Chasing 100 % density | removes navigation and accessibility | stop at diminishing returns |
| Headings like "Overview" | agents cannot match a question | question headings with direct answers |

## Checklist

- [ ] JSON-LD as one block per node, each with `@context` and `@type`, linked by `@id`; test in place
- [ ] Framework markers stripped outside hydrated islands
- [ ] Card images with at most four widths; no `sizes` without `srcset`
- [ ] HTML weight and density measured before and after on three page types
- [ ] Landmarks, one `h1`, `main article`, question headings, direct answers
- [ ] Sources, author and dates visible and in structured data
- [ ] Running text checked for sentence length
