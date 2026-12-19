---
description: "Markdown twins for content pages: the build writes <page>.md next to every indexable page, converted from the final HTML so it matches what readers see, with navigation, ads, images and buttons removed, links absolute, tables and lists kept, served as text/markdown with UTF-8 and linked from llms.txt, search hits and an alternate link. Use when agents should read pages without HTML noise, when adding a get_<item> tool, or when Markdown output drifts from the rendered page."
---

# Markdown twins

A Markdown twin is the clean text of one page at a predictable URL: `/guides/descale-kettle` → `/guides/descale-kettle.md`. Agents read it instead of the HTML. That costs a fraction of the tokens and contains no menus, banners or scripts to misread.

## When to use

- A content site wants agents to quote its pages accurately
- A `get_<item>` tool needs the full text of an item
- Existing `.md` output is built from the source files and shows shortcodes, component tags or text the page does not show

Not for: pages without a main content area (search results, forms), or private content.

## Method

1. **Convert from the built HTML, not from the source.** Source Markdown or MDX contains component syntax, includes and frontmatter that the page renders differently. Converting the final HTML in a post-build hook guarantees the twin says exactly what the page says.
2. **Select the content root.** Usually `main article`. Pages without it get no twin.
3. **Remove what is not content:** `script`, `style`, `template`, `svg`, `picture`, `img`, `button`, `nav`, `form`, `[hidden]`, `[aria-hidden="true"]`, ad slots, affiliate frames, sidebars, FAQ toggle icons. Keep `figcaption` text when it carries information.
4. **Convert structure:**
   - headings keep their level
   - paragraphs separated by a blank line
   - list items one line each, nested lists indented by two spaces, ordered lists keep their start number
   - a heading inside a list item becomes bold inline text
   - tables become pipe tables with a header row
   - `dt` and its `dd` on one line
   - links absolute against the canonical origin; in-page anchors become plain text
5. **Add a title block** if the article element does not contain the H1, description and date: agents need them to cite.
6. **Write `<path>.md`** next to `<path>/index.html` or `<path>.html`, only for pages in the search index.
7. **Serve** with `Content-Type: text/markdown; charset=utf-8` and `Access-Control-Allow-Origin: *`. Add `<link rel="alternate" type="text/markdown" href="….md">` to the page head and `markdownUrl` to every search hit and the `llms.txt` item list.
8. **Keep twins out of search engines' index** if they would compete with the HTML: `X-Robots-Tag: noindex` on `*.md`, or a canonical `Link` header pointing to the HTML page.

A converter based on `node-html-parser` is in [`references/html-to-markdown.ts`](references/html-to-markdown.ts). Adjust `SKIP` to your markup.

## Tests

- A fixture page with headings, nested lists, a table, a link, an image, an ad slot and a button converts to the expected Markdown exactly.
- Build test: every URL in the search index has a twin; no twin contains `<script`, `class="`, or the site navigation text.
- The headers file sets the Markdown content type with charset.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Serving the raw source `.mdx` | component tags and frontmatter, text that differs from the page | convert the built HTML |
| Twin at a different path scheme (`/md/123`) | agents cannot derive it from the page URL | page URL plus `.md` |
| Relative links in the twin | broken once the agent quotes them elsewhere | absolute links |
| Images as Markdown images | agents fetch them, alt text duplicates the caption | drop images, keep captions with information |
| Twin for every URL incl. tag and search pages | thin duplicates, wasted crawl | twins for indexable content pages only |
| No charset | broken non-ASCII characters | `text/markdown; charset=utf-8` |

## Checklist

- [ ] Twins generated post-build from final HTML
- [ ] Only indexable content pages get one
- [ ] Navigation, ads, images, buttons, hidden elements removed
- [ ] Headings, lists, tables, definition lists converted; links absolute
- [ ] Title, description and date present for citation
- [ ] Served as `text/markdown; charset=utf-8` with open CORS
- [ ] Linked via `rel="alternate"`, `markdownUrl` in hits, and `llms.txt`
- [ ] Fixture test and build test in place
