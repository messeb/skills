/**
 * Page module that registers the WebMCP tools. Include it as a module script on every page,
 * after the inline manifest:
 *
 *   <script type="application/json" id="webmcp-manifest">{…manifest, "<" escaped as <…}</script>
 *   <script type="module" src="/webmcp-register.js"></script>
 *
 * The tool code (`./webmcp-client`, which calls the shared tool core with fetch-based loaders)
 * loads on the first call only.
 */
import { formTools, installModelContext, modelContexts, nativeModelContext, type ModelContextLike, type PolyfillTool } from './polyfill'

interface Manifest {
  url: string
  tools: { name: string; description: string; inputSchema: unknown; annotations?: unknown }[]
}

const source = document.getElementById('webmcp-manifest')?.textContent
if (source) {
  const manifest = JSON.parse(source) as Manifest
  const tools: PolyfillTool[] = manifest.tools.map((tool) => ({
    ...tool,
    async execute(input, client) {
      try {
        const { execute } = await import('./webmcp-client')
        return await execute(tool.name, input, manifest, client?.signal)
      } catch (error) {
        const text = error instanceof Error ? error.message : String(error)
        return { content: [{ type: 'text', text }], isError: true }
      }
    },
  }))

  const done = new WeakSet<ModelContextLike>()
  const registerAll = (context: ModelContextLike) => {
    if (done.has(context)) return
    done.add(context)
    for (const tool of tools) {
      try {
        const pending = context.registerTool(tool)
        if (pending instanceof Promise) pending.catch((error) => console.warn(`[webmcp] ${tool.name}:`, error))
      } catch (error) {
        console.warn(`[webmcp] ${tool.name}:`, error)
      }
    }
  }

  const native = nativeModelContext()
  // Without native support nobody reads the form attributes: the polyfill offers them too.
  if (!native) tools.push(...formTools())
  registerAll(native ?? installModelContext())
  // A browser or extension may bring its own model context after this ran.
  const again = () => modelContexts().forEach(registerAll)
  addEventListener('load', again)
  setTimeout(again, 3000)
  setTimeout(again, 10000)
}

/*
 * webmcp-client.ts (sketch):
 *
 * let index: Promise<SearchDoc[]> | undefined
 * const getText = async (path: string, signal?: AbortSignal) => {
 *   const res = await fetch(path, { signal: signal ?? null })
 *   return res.ok ? res.text() : null
 * }
 * export function execute(name, input, manifest, signal) {
 *   return runTool(name, input, {
 *     manifest,
 *     origins: [...new Set([location.origin, new URL(manifest.url).origin])],
 *     base: location.href,
 *     loadIndex: () => (index ??= getText('/search-index.json', signal).then((t) => JSON.parse(t!))
 *       .catch((e) => { index = undefined; throw e })),
 *     loadText: (path) => getText(path, signal),
 *   }, search)
 * }
 */
