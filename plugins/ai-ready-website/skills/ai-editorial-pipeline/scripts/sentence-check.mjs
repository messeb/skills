#!/usr/bin/env node
/**
 * Sentence length check for Markdown/MDX content (rule "Sentence flow" in the rule book).
 * Checks running text only: frontmatter fields such as the lead and FAQ answers, and body
 * paragraphs. Headings, lists, tables, quotes, HTML and `:::` container blocks are skipped.
 *
 *   node sentence-check.mjs [options] <slug …>   these files, exit 1 on a rule break
 *   node sentence-check.mjs [options] --drafts   every file with draft: true
 *   node sentence-check.mjs [options] --all      every file, report only (exit 0)
 *
 * Options:
 *   --dir <path>        content folder (default: src/content/articles)
 *   --ext <list>        file extensions (default: .md,.mdx)
 *   --lang <de|en>      abbreviation rules (default: en)
 *   --min <n> --max <n> sentence length in words (default: 10 and 20)
 *   --fields <list>     frontmatter fields with running text (default: lead,faq.answer)
 *
 * Rule: sentences have min–max words. A shorter one is a hook (emphasis, the "Yes." that opens
 * an FAQ answer, a short opener): at most one per paragraph or answer. Longer than max is always
 * a break. Frontmatter is parsed with the `yaml` package when the project has it installed;
 * without it only the body is checked.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ABBREVIATIONS = {
  de: [
    'z. B.', 'd. h.', 'u. a.', 'o. ä.', 'u. U.', 's. o.', 's. u.', 'ca.', 'bzw.', 'evtl.', 'ggf.', 'inkl.',
    'exkl.', 'max.', 'min.', 'Min.', 'Std.', 'Sek.', 'Nr.', 'etc.', 'usw.', 'vgl.', 'Dr.', 'Prof.', 'St.',
    'Abs.', 'Art.', 'Tel.', 'bspw.', 'zzgl.', 'mind.', 'gem.', 'lt.', 'Mio.', 'Mrd.', 'Jh.', 'Kap.', 'S.',
  ],
  en: [
    'e.g.', 'i.e.', 'etc.', 'vs.', 'approx.', 'incl.', 'excl.', 'max.', 'min.', 'Mr.', 'Mrs.', 'Ms.', 'Dr.',
    'Prof.', 'St.', 'No.', 'Fig.', 'Vol.', 'Inc.', 'Ltd.', 'Co.', 'Jr.', 'Sr.', 'U.S.', 'U.K.', 'a.m.', 'p.m.',
  ],
}
const MONTHS = {
  de: 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember',
  en: '',
}
const DOT = '\u0000'

/** Plain text of one Markdown paragraph: links, emphasis, code and HTML tags removed. */
export function plain(md) {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Sentences of a plain text; abbreviations, decimals and ordinal dates do not end a sentence. */
export function sentences(text, lang = 'en') {
  let t = text
  for (const a of ABBREVIATIONS[lang] ?? ABBREVIATIONS.en) {
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${a.replace(/[.]/g, '\\.').replace(/ /g, '\\s?')}`, 'gu')
    t = t.replace(pattern, (m) => m.replace(/\./g, DOT))
  }
  if (MONTHS[lang]) t = t.replace(new RegExp(`(\\d)\\.(\\s+(?:${MONTHS[lang]}))`, 'g'), `$1${DOT}$2`)
  t = t.replace(/(\d)\.(\d)/g, `$1${DOT}$2`).replace(/(\d)\.(\s+\p{Ll})/gu, `$1${DOT}$2`)
  return t
    .split(/(?<=[.!?…])["'“”»]?\s+(?=[„"“«'\p{Lu}\p{N}])/u)
    .map((s) => s.split(DOT).join('.').trim())
    .filter(Boolean)
}

export const wordCount = (sentence) => sentence.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length

/** Paragraphs of running text in a Markdown body; list, table, heading, HTML and `:::` blocks skipped. */
export function bodyParagraphs(body) {
  const out = []
  let depth = 0
  for (const raw of body.split(/\n\s*\n/)) {
    const block = raw.trim()
    if (!block) continue
    const lines = block.split('\n')
    // A block inside a container opened in an earlier block is skipped, also the one that closes it.
    const inside = depth > 0
    for (const line of lines) {
      if (/^:::\w/.test(line.trim())) depth++
      else if (/^:::+$/.test(line.trim())) depth = Math.max(0, depth - 1)
    }
    const first = lines[0].trim()
    if (inside || depth > 0 || /^:::/.test(first) || /^```/.test(first)) continue
    if (/^(#|[-*+]\s|\d+\.\s|\||>|<|import\s|export\s|!\[)/.test(first)) continue
    const text = plain(block)
    if (text) out.push(text)
  }
  return out
}

/** Rule breaks of one group of sentences (a paragraph, the lead or one FAQ answer). */
export function checkGroup(text, where, { min = 10, max = 20, lang = 'en' } = {}) {
  const found = []
  const list = sentences(text, lang).map((s) => ({ s, n: wordCount(s) }))
  const short = list.filter((x) => x.n < min)
  for (const x of list) if (x.n > max) found.push({ where, kind: 'long', words: x.n, sentence: x.s })
  if (short.length > 1) for (const x of short.slice(1)) found.push({ where, kind: 'short', words: x.n, sentence: x.s })
  return { found, count: list.length, inRange: list.filter((x) => x.n >= min && x.n <= max).length }
}

/** Values of a frontmatter field path: `lead`, or `faq.answer` for every answer in the faq list. */
function fieldValues(data, path) {
  const [head, ...rest] = path.split('.')
  const value = data?.[head]
  if (value === undefined || value === null) return []
  if (!rest.length) return typeof value === 'string' ? [value] : []
  const items = Array.isArray(value) ? value : [value]
  return items.flatMap((item) => fieldValues(item, rest.join('.')))
}

export function checkFile(source, { parseYaml, fields = ['lead', 'faq.answer'], ...rule } = {}) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source)
  const data = match && parseYaml ? parseYaml(match[1]) : {}
  const body = match ? match[2] : source
  const groups = []
  for (const field of fields)
    for (const [i, text] of fieldValues(data, field).entries()) groups.push([text, `${field} ${i + 1}`])
  for (const [i, p] of bodyParagraphs(body).entries()) groups.push([p, `paragraph ${i + 1}`])
  let count = 0
  let inRange = 0
  const found = []
  for (const [text, where] of groups) {
    if (!text.trim()) continue
    const r = checkGroup(plain(text), where, rule)
    count += r.count
    inRange += r.inRange
    found.push(...r.found)
  }
  const draft = match ? /^draft:\s*true\s*$/m.test(match[1]) : false
  return { draft, count, inRange, found }
}

function option(args, name, fallback) {
  const i = args.indexOf(name)
  if (i < 0) return fallback
  const value = args[i + 1]
  args.splice(i, 2)
  return value
}

async function main(argv) {
  const args = [...argv]
  const dir = resolve(option(args, '--dir', 'src/content/articles'))
  const exts = option(args, '--ext', '.md,.mdx').split(',')
  const lang = option(args, '--lang', 'en')
  const min = Number(option(args, '--min', '10'))
  const max = Number(option(args, '--max', '20'))
  const fields = option(args, '--fields', 'lead,faq.answer').split(',').filter(Boolean)
  const reportOnly = args.includes('--all')
  const drafts = args.includes('--drafts')
  const slugs = args.filter((a) => !a.startsWith('--'))
  if (!slugs.length && !drafts && !reportOnly) {
    console.log('usage: node sentence-check.mjs [--dir d] [--lang de|en] [--min n] [--max n] <slug …> | --drafts | --all')
    process.exit(2)
  }
  let parseYaml
  try {
    // Resolve from the project the check runs in, not from this script's folder.
    parseYaml = createRequire(join(process.cwd(), 'package.json'))('yaml').parse
  } catch {
    console.warn('note: package "yaml" not found, frontmatter fields are not checked')
  }
  const files = readdirSync(dir).filter((f) => exts.some((e) => f.endsWith(e)))
  let failed = false
  for (const file of files) {
    const slug = file.replace(/\.[^.]+$/, '')
    if (slugs.length && !slugs.includes(slug)) continue
    const r = checkFile(readFileSync(join(dir, file), 'utf8'), { parseYaml, fields, min, max, lang })
    if (drafts && !slugs.length && !r.draft) continue
    const share = r.count ? Math.round((r.inRange / r.count) * 100) : 100
    console.log(`${slug}: ${r.count} sentences, ${share} % with ${min}–${max} words, ${r.found.length} to fix`)
    if (reportOnly) continue
    for (const f of r.found) {
      const why = f.kind === 'long' ? `${f.words} words, max ${max}` : `${f.words} words, second short sentence`
      console.log(`  ${f.where} (${why}): ${f.sentence}`)
    }
    if (r.found.length) failed = true
  }
  process.exit(failed && !reportOnly ? 1 : 0)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2))
