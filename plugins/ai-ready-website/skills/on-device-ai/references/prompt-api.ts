/**
 * Search suggestions from the browser's on-device model (Prompt API, `LanguageModel`).
 * Runs only where the model is already on the device: no download is started, nothing leaves
 * the browser. Verify the API shape against the current Chrome built-in AI docs.
 *
 * Inline loader (put in the page; a few hundred bytes):
 *
 *   <script type="application/json" id="ai-suggest">{"instructions":"…","language":"en"}</script>
 *   <script type="module">
 *     const source = document.getElementById('ai-suggest')?.textContent
 *     if (source && 'LanguageModel' in globalThis) {
 *       const config = JSON.parse(source)
 *       const languages = [config.language]
 *       LanguageModel.availability({ expectedInputs: [{ type: 'text', languages }], expectedOutputs: [{ type: 'text', languages }] })
 *         .then(async (state) => {
 *           if (state !== 'available') return
 *           const { attachSuggestions } = await import('/ai-suggest.js')
 *           attachSuggestions(config)
 *         })
 *         .catch(() => {})
 *     }
 *   </script>
 */

interface LanguageModelSession {
  prompt(input: string, options?: { responseConstraint?: object; signal?: AbortSignal | undefined }): Promise<string>
  clone?(options?: { signal?: AbortSignal | undefined }): Promise<LanguageModelSession>
  destroy(): void
}
interface LanguageModelStatic {
  availability(options?: object): Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>
  create(options?: object): Promise<LanguageModelSession>
}

export const MAX_SUGGESTIONS = 3
const MAX_TERM_LENGTH = 40

export const SUGGESTION_SCHEMA = {
  type: 'array',
  items: { type: 'string', maxLength: MAX_TERM_LENGTH },
  maxItems: MAX_SUGGESTIONS,
} as const

const languageModel = (): LanguageModelStatic | undefined =>
  (globalThis as { LanguageModel?: LanguageModelStatic }).LanguageModel

const languageOptions = (language: string) => ({
  expectedInputs: [{ type: 'text', languages: [language] }],
  expectedOutputs: [{ type: 'text', languages: [language] }],
})

/** True only when the model can answer now in this language. Never triggers a download. */
export async function promptAvailable(language: string): Promise<boolean> {
  const model = languageModel()
  if (!model) return false
  try {
    return (await model.availability(languageOptions(language))) === 'available'
  } catch {
    return false
  }
}

/** Distinct, short terms from the model's answer, never the query itself. */
export function parseTerms(answer: string, query: string): string[] {
  let list: unknown
  try {
    list = JSON.parse(answer)
  } catch {
    return []
  }
  if (!Array.isArray(list)) return []
  const seen = new Set([query.trim().toLocaleLowerCase()])
  const terms: string[] = []
  for (const item of list) {
    if (typeof item !== 'string') continue
    const term = item.replace(/\s+/g, ' ').trim()
    const key = term.toLocaleLowerCase()
    if (term.length < 2 || term.length > MAX_TERM_LENGTH || seen.has(key)) continue
    seen.add(key)
    terms.push(term)
    if (terms.length === MAX_SUGGESTIONS) break
  }
  return terms
}

export interface Suggester {
  suggest(query: string, signal?: AbortSignal): Promise<string[]>
  destroy(): void
}

/** One base session with the system instructions; each query runs in a clone. Null if not ready. */
export async function createSuggester(instructions: string, language: string): Promise<Suggester | null> {
  const model = languageModel()
  if (!model || !(await promptAvailable(language))) return null
  let base: LanguageModelSession
  try {
    base = await model.create({ ...languageOptions(language), initialPrompts: [{ role: 'system', content: instructions }] })
  } catch {
    return null
  }
  return {
    async suggest(query, signal) {
      let session: LanguageModelSession | undefined
      try {
        session = base.clone ? await base.clone({ signal }) : base
        const answer = await session.prompt(query, { responseConstraint: SUGGESTION_SCHEMA, signal })
        return parseTerms(answer, query)
      } catch {
        return []
      } finally {
        if (session && session !== base) session.destroy()
      }
    },
    destroy: () => base.destroy(),
  }
}

/**
 * Keep only suggestions that find something on the site. `count` runs the site search.
 */
export async function usefulSuggestions(terms: string[], count: (term: string) => Promise<number>): Promise<string[]> {
  const checked = await Promise.all(terms.map(async (t) => ((await count(t)) > 0 ? t : null)))
  return checked.filter((t): t is string => t !== null)
}
