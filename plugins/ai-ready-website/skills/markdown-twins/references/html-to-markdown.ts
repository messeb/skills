/**
 * Page HTML → Markdown twin. Run in a post-build hook over every indexable page and write
 * `<page path>.md`. Requires `node-html-parser`.
 *
 * Converts what the page shows: headings, paragraphs, list items (one line each; a heading in an
 * item becomes bold), tables with a header row, definition terms with their value on one line,
 * links made absolute. Leaves out navigation, images, buttons, ads and hidden elements.
 */
import { NodeType, parse, type HTMLElement, type Node } from 'node-html-parser'

/** Adjust to your markup: ad slots, sidebars, share bars, toggle icons. */
const SKIP = [
  'script',
  'style',
  'template',
  'svg',
  'picture',
  'img',
  'button',
  'nav',
  'form',
  '[hidden]',
  '[aria-hidden="true"]',
  '.ad-slot',
  '.sidebar',
].join(',')

const BLOCKS = new Set([
  'P',
  'DIV',
  'SECTION',
  'ASIDE',
  'HEADER',
  'FOOTER',
  'FIGURE',
  'FIGCAPTION',
  'DETAILS',
  'SUMMARY',
  'DD',
  'BLOCKQUOTE',
  'OL',
  'UL',
  'TABLE',
])

const squash = (text: string) => text.replace(/\s+/g, ' ').trim()
const textOf = (node: Node) => squash(node.textContent)

/** Markdown of the page's main article, or null if the page has none. */
export function articleMarkdown(html: string, base: string, rootSelector = 'main article'): string | null {
  const root = parse(html).querySelector(rootSelector)
  if (!root) return null
  for (const el of root.querySelectorAll(SKIP)) el.remove()

  const out: string[] = []
  let line = ''
  let indent = ''
  const flush = () => {
    const text = squash(line)
    if (text) out.push(indent + text)
    line = ''
    indent = ''
  }

  /** `inline`: inside a list item, where blocks only add a space and headings turn bold. */
  const walk = (node: Node, prefix: string, inline: boolean) => {
    if (node.nodeType === NodeType.TEXT_NODE) {
      line += node.textContent
      return
    }
    if (node.nodeType !== NodeType.ELEMENT_NODE) return
    const el = node as HTMLElement
    const tag = el.rawTagName?.toUpperCase() ?? ''
    const heading = /^H([1-6])$/.exec(tag)
    if (heading) {
      if (inline) line += ` **${textOf(el)}** `
      else {
        flush()
        out.push(`${'#'.repeat(Number(heading[1]))} ${textOf(el)}`)
      }
      return
    }
    if (tag === 'LI') {
      flush()
      const list = el.parentNode
      const ordered = list?.rawTagName?.toUpperCase() === 'OL'
      const number = ordered ? list.children.indexOf(el) + Number(list.getAttribute('start') ?? 1) : 0
      indent = prefix
      line = `${ordered ? `${number}.` : '-'} `
      for (const child of el.childNodes) {
        const childTag = (child as HTMLElement).rawTagName?.toUpperCase()
        if (childTag === 'UL' || childTag === 'OL') {
          flush()
          walk(child, `${prefix}  `, false)
        } else walk(child, prefix, true)
      }
      flush()
      return
    }
    if (tag === 'TABLE') {
      flush()
      const rows = el.querySelectorAll('tr').map((tr) => tr.children.map(textOf))
      const lines = rows.flatMap((cells, i) => {
        const row = `| ${cells.join(' | ')} |`
        return i === 0 ? [row, `|${cells.map(() => ' --- |').join('')}`] : [row]
      })
      if (lines.length) out.push(lines.join('\n'))
      return
    }
    if (tag === 'A') {
      const href = el.getAttribute('href')
      const text = textOf(el)
      line += !href || href.startsWith('#') || !text ? text : `[${text}](${new URL(href, base).href})`
      return
    }
    if (tag === 'BR') {
      if (inline) line += ' '
      else flush()
      return
    }
    if (tag === 'DT') {
      if (!inline) flush()
      line += `${textOf(el)} `
      return
    }
    const block = BLOCKS.has(tag)
    if (block) {
      if (inline) line += ' '
      else if (tag !== 'DD') flush()
    }
    for (const child of el.childNodes) walk(child, prefix, inline)
    if (block) {
      if (inline) line += ' '
      else flush()
    }
  }

  walk(root, '', false)
  flush()
  return `${out.join('\n\n')}\n`
}

/** Where the twin of a page lives: `/guides/descale-kettle` → `/guides/descale-kettle.md`. */
export const markdownPath = (pagePath: string) => `${pagePath.replace(/\/+$/, '')}.md`
