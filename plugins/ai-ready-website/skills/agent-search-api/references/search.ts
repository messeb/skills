/**
 * Static search over a build-time index, tuned for agent queries (whole questions).
 * Pure, so the ranking is unit-tested. Adapt the SearchDoc fields and pick the stopword list
 * for the site's language.
 */
export interface SearchDoc {
  url: string
  title: string
  description: string
  category: string
  categoryLabel: string
  tags: string[]
  body: string
  updated: string
}

export interface SearchHit extends SearchDoc {
  score: number
  snippet: string
}

export type SearchOutcome =
  | { status: 'empty' }
  | { status: 'short'; minChars: number }
  /** partial: no document matched every term; the hits match most of them. */
  | { status: 'ok'; terms: string[]; hits: SearchHit[]; partial?: true }

/** Lower case, diacritics removed, ß → ss. Extend for other languages (æ → ae, ø → o). */
export function normalize(value: string): string {
  return value.toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/\p{M}/gu, '')
}

/** Words without topic in a question. Normalized (no diacritics). Extend from real query logs. */
export const STOPWORDS: Record<string, string> = {
  en:
    'what how where when why which who whom whose i you he she it we they me my your our their ' +
    'a an the and or but also only very more much so then just ' +
    'in on at of to for from with by about into over under against without through ' +
    'is are was were be been do does did can could should would will may might must ' +
    'get gets make makes help helps best quickly fast easy easily properly myself yourself',
  de:
    'was wie wo wann warum wieso weshalb welche welcher welches wer wen wem ' +
    'ich du er sie es wir ihr man mich mir dich dir uns euch mein meine meinen meinem meiner dein deine sein seine ' +
    'der die das den dem des ein eine einen einem einer eines ' +
    'und oder aber auch noch nur schon sehr mehr viel so dann denn doch mal ' +
    'in im an am auf aus bei mit nach von vom zu zum zur fur uber unter vor gegen ohne um bis durch ' +
    'ist sind war bin bist kann kannst konnen soll sollte muss mussen darf will mochte ' +
    'tun tue macht machen mache hilft helfen geht gehen bekomme bekommt kriege kriegt gibt habe hat haben werden wird ' +
    'richtig besten beste schnellsten schnell einfach selbst',
}

export function makeTokenizer(language: keyof typeof STOPWORDS | string) {
  const stop = new Set((STOPWORDS[language] ?? '').split(' ').filter(Boolean))
  /** Search terms: normalized words without stopwords, unless only stopwords are left. */
  return (query: string): string[] => {
    const words = [
      ...new Set(
        normalize(query)
          .split(/[^\p{L}\p{N}]+/u)
          .filter(Boolean),
      ),
    ]
    const content = words.filter((w) => !stop.has(w))
    return content.length ? content : words
  }
}

const WEIGHTS = { title: 10, tags: 6, description: 3, category: 2, body: 1 } as const
const TITLE_START_BONUS = 2
const FIELD_BONUS = 0.25
/** Partial matches only from this many terms; shorter queries stay strict. */
const PARTIAL_MIN_TERMS = 3

/** Full weight at a word start, half inside a word (compounds), 0 if absent. */
function fieldWeight(field: string, term: string, weight: number): number {
  let at = field.indexOf(term)
  if (at < 0) return 0
  while (at >= 0) {
    if (at === 0 || /[^\p{L}\p{N}]/u.test(field[at - 1] ?? '')) return weight
    at = field.indexOf(term, at + 1)
  }
  return weight / 2
}

function scoreDoc(doc: SearchDoc, terms: string[], minMatched = terms.length): number {
  const fields = {
    title: normalize(doc.title),
    tags: normalize(doc.tags.join(' ')),
    description: normalize(doc.description),
    category: normalize(doc.categoryLabel),
    body: normalize(doc.body),
  }
  let total = 0
  let hits = 0
  for (const term of terms) {
    let best = 0
    let matched = 0
    for (const [field, weight] of Object.entries(WEIGHTS)) {
      const w = fieldWeight(fields[field as keyof typeof fields], term, weight)
      if (w > 0) matched++
      best = Math.max(best, w)
    }
    if (best === 0) {
      if (minMatched >= terms.length) return 0
      continue
    }
    hits++
    if (fields.title.startsWith(term)) best += TITLE_START_BONUS
    total += best + (matched - 1) * FIELD_BONUS
  }
  return hits >= minMatched ? total : 0
}

/** About `length` characters of body text around the first match, cut at word boundaries. */
export function makeSnippet(doc: SearchDoc, terms: string[], length = 180): string {
  const haystack = normalize(doc.body)
  const at = Math.min(...terms.map((t) => haystack.indexOf(t)).filter((i) => i >= 0))
  if (!Number.isFinite(at)) return doc.description
  let start = Math.max(0, at - Math.floor(length / 3))
  if (start > 0) start = doc.body.indexOf(' ', start) + 1 || start
  let end = Math.min(doc.body.length, start + length)
  if (end < doc.body.length) end = doc.body.lastIndexOf(' ', end) > start ? doc.body.lastIndexOf(' ', end) : end
  return `${start > 0 ? '… ' : ''}${doc.body.slice(start, end).trim()}${end < doc.body.length ? ' …' : ''}`
}

export function search(
  docs: readonly SearchDoc[],
  query: string,
  { minChars = 2, category, language = 'en' }: { minChars?: number; category?: string[]; language?: string } = {},
): SearchOutcome {
  const trimmed = query.trim()
  if (!trimmed) return { status: 'empty' }
  if (trimmed.length < minChars) return { status: 'short', minChars }
  const terms = makeTokenizer(language)(trimmed)
  const pool = docs.filter((d) => !category?.length || category.includes(d.category))
  const rank = (minMatched: number) =>
    pool
      .map((d) => ({ ...d, score: scoreDoc(d, terms, minMatched), snippet: '' }))
      .filter((d) => d.score > 0)
      .sort((a, b) => b.score - a.score || b.updated.localeCompare(a.updated))
      .map((d) => ({ ...d, snippet: makeSnippet(d, terms) }))
  const hits = rank(terms.length)
  if (!hits.length && terms.length >= PARTIAL_MIN_TERMS) {
    const partial = rank(Math.ceil((terms.length * 2) / 3))
    if (partial.length) return { status: 'ok', terms, hits: partial, partial: true }
  }
  return { status: 'ok', terms, hits }
}
