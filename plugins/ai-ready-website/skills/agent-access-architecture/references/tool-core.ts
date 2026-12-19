/**
 * Shared read-only tool core for a content site. Used by the MCP endpoint, the WebMCP tools in
 * the browser and the HTTP search; each host passes how it reads the site's static files.
 *
 * Adapt: rename the tools to your domain (search_recipes, get_recipe, list_cuisines), replace
 * SearchDoc fields with your index fields, and plug in your ranking (see agent-search-api).
 */

export interface SearchDoc {
  url: string // site-relative path, no trailing slash
  title: string
  description: string
  category: string // facet id
  categoryLabel: string
  tags: string[]
  body: string // plain text
  updated: string // ISO date
}

export interface Facet {
  id: string
  title: string
  description: string
  url: string
}

export interface ToolDefinition {
  name: string
  description: string
  inputSchema: {
    type: 'object'
    properties: Record<string, Record<string, unknown>>
    required?: string[]
    additionalProperties: false
  }
  annotations: { readOnlyHint: true }
}

export interface Manifest {
  name: string
  description: string
  url: string // canonical origin with trailing slash
  language: string
  tools: ToolDefinition[]
  categories: Facet[]
  resources: { searchIndex: string; llmsTxt: string }
}

export interface ToolResult {
  content: { type: 'text'; text: string }[]
  structuredContent?: Record<string, unknown>
  isError?: boolean
}

export interface ToolDeps {
  manifest: Manifest
  /** Origins whose absolute URLs count as this site: the canonical one and the serving one. */
  origins: string[]
  /** Base for relative URLs the agent passes. */
  base: string
  loadIndex(): Promise<SearchDoc[]>
  /** Text of a static file of this site, or null if it does not exist. */
  loadText(path: string): Promise<string | null>
}

export interface SearchOutcome {
  status: 'empty' | 'short' | 'ok'
  minChars?: number
  hits?: (SearchDoc & { score: number; snippet: string })[]
  partial?: boolean
}

export type SearchFn = (docs: readonly SearchDoc[], query: string, opts: { category?: string[] }) => SearchOutcome

export const TOOL_NAMES = { search: 'search_articles', get: 'get_article', list: 'list_categories' } as const
export const MAX_HITS = 20
export const DEFAULT_HITS = 10

export const markdownPath = (path: string) => `${path.replace(/\/+$/, '')}.md`

export const result = (data: Record<string, unknown>): ToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  structuredContent: data,
})

export const failure = (message: string): ToolResult => ({ content: [{ type: 'text', text: message }], isError: true })

export function hitLimit(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return DEFAULT_HITS
  return Math.min(MAX_HITS, Math.max(1, Math.trunc(n)))
}

/** Resolves a path or absolute URL to an indexed path on one of the site's origins, else null. */
export function itemPathOf(value: unknown, base: string, origins: readonly string[], paths: ReadonlySet<string>) {
  if (typeof value !== 'string' || !value.trim()) return null
  let url: URL
  try {
    url = new URL(value.trim(), base)
  } catch {
    return null
  }
  if (!origins.includes(url.origin)) return null
  let path: string
  try {
    path = decodeURIComponent(url.pathname)
  } catch {
    return null
  }
  path = path.replace(/\/+$/, '') || '/'
  return paths.has(path) ? path : null
}

function hit(doc: SearchDoc & { score: number; snippet: string }, site: string) {
  return {
    title: doc.title,
    url: new URL(doc.url, site).href,
    markdownUrl: new URL(markdownPath(doc.url), site).href,
    description: doc.description,
    category: doc.category,
    updated: doc.updated,
    snippet: doc.snippet,
    score: Math.round(doc.score * 100) / 100,
  }
}

/** Runs one tool. Never throws: problems come back as isError results the agent can act on. */
export async function runTool(name: string, input: unknown, deps: ToolDeps, search: SearchFn): Promise<ToolResult> {
  const args = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  try {
    if (name === TOOL_NAMES.list) return result({ categories: deps.manifest.categories })
    if (name !== TOOL_NAMES.search && name !== TOOL_NAMES.get) return failure(`Unknown tool: ${name}`)

    const docs = await deps.loadIndex()
    if (name === TOOL_NAMES.search) {
      const query = typeof args.query === 'string' ? args.query : ''
      const category = typeof args.category === 'string' && args.category ? [args.category] : undefined
      if (category && !deps.manifest.categories.some((c) => c.id === category[0]))
        return failure(`Unknown category: ${category[0]}. Use an id from ${TOOL_NAMES.list}.`)
      const outcome = search(docs, query, category ? { category } : {})
      if (outcome.status === 'empty') return failure('query is required.')
      if (outcome.status === 'short') return failure(`query needs at least ${outcome.minChars} characters.`)
      const all = outcome.hits ?? []
      return result({
        query,
        total: all.length,
        ...(outcome.partial ? { partial: true } : {}),
        hits: all.slice(0, hitLimit(args.limit)).map((h) => hit(h, deps.manifest.url)),
      })
    }

    const path = itemPathOf(args.url, deps.base, deps.origins, new Set(docs.map((d) => d.url)))
    if (!path) return failure(`Unknown article. Pass a URL or path returned by ${TOOL_NAMES.search}.`)
    const doc = docs.find((d) => d.url === path)!
    const markdown = await deps.loadText(markdownPath(path))
    if (markdown === null) return failure(`${path}: text not available.`)
    return result({
      title: doc.title,
      url: new URL(path, deps.manifest.url).href,
      markdownUrl: new URL(markdownPath(path), deps.manifest.url).href,
      description: doc.description,
      category: doc.category,
      updated: doc.updated,
      markdown,
    })
  } catch (error) {
    return failure(error instanceof Error ? error.message : String(error))
  }
}

/** GET /api/search: the search tool over plain HTTP. 200 with the tool's JSON, or 400 { error }. */
export async function searchApi(params: URLSearchParams, deps: ToolDeps, search: SearchFn) {
  const input: Record<string, unknown> = { query: params.get('q') ?? '' }
  const category = params.get('category')
  const limit = params.get('limit')
  if (category) input.category = category
  if (limit) input.limit = limit
  const r = await runTool(TOOL_NAMES.search, input, deps, search)
  if (r.isError) return { status: 400, body: { error: r.content[0]?.text ?? 'error' } }
  return { status: 200, body: r.structuredContent }
}
