/**
 * Minimal WebMCP model context for browsers without native support, so agents that read the
 * page (extensions, test harnesses, scanners) find the tools. Shape: registerTool(tool,
 * { signal }), unregisterTool, getTools, executeTool, provideContext, clearContext and a
 * `toolchange` event. Native support always wins; verify the API against the current explainer.
 */
export interface PolyfillTool {
  name: string
  description: string
  inputSchema?: unknown
  annotations?: unknown
  execute(input: Record<string, unknown>, client: { signal?: AbortSignal }): Promise<unknown>
}

export interface ModelContextLike {
  registerTool(tool: PolyfillTool, options?: { signal?: AbortSignal }): unknown
}

const usable = (mc: unknown): mc is ModelContextLike =>
  !!mc && typeof (mc as ModelContextLike).registerTool === 'function'

/** Every distinct model context the page exposes, document first. */
export function modelContexts(): ModelContextLike[] {
  const found = [
    (document as unknown as { modelContext?: unknown }).modelContext,
    (navigator as unknown as { modelContext?: unknown }).modelContext,
  ].filter(usable)
  return [...new Set(found)]
}

export const nativeModelContext = (): ModelContextLike | undefined => modelContexts()[0]

export function installModelContext(): ModelContextLike {
  const tools = new Map<string, PolyfillTool>()
  const events = new EventTarget()
  const changed = () => events.dispatchEvent(new Event('toolchange'))
  const context = {
    polyfill: true,
    registerTool(tool: PolyfillTool, options: { signal?: AbortSignal } = {}) {
      if (!tool || typeof tool.name !== 'string' || typeof tool.execute !== 'function')
        throw new TypeError('registerTool needs a name and an execute function')
      if (tools.has(tool.name)) throw new Error(`Tool already registered: ${tool.name}`)
      if (options.signal?.aborted) return
      tools.set(tool.name, tool)
      options.signal?.addEventListener('abort', () => context.unregisterTool(tool.name), { once: true })
      changed()
    },
    unregisterTool(name: string) {
      if (tools.delete(name)) changed()
    },
    provideContext({ tools: list = [] }: { tools?: PolyfillTool[] } = {}) {
      tools.clear()
      for (const tool of list) tools.set(tool.name, tool)
      changed()
    },
    clearContext() {
      tools.clear()
      changed()
    },
    async getTools() {
      return [...tools.values()].map(({ execute: _execute, ...definition }) => definition)
    },
    async executeTool(tool: string | { name: string }, input: Record<string, unknown> = {}, options: { signal?: AbortSignal } = {}) {
      const name = typeof tool === 'string' ? tool : tool?.name
      const found = tools.get(name)
      if (!found) throw new Error(`Unknown tool: ${name}`)
      return found.execute(input, options.signal ? { signal: options.signal } : {})
    },
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
    dispatchEvent: events.dispatchEvent.bind(events),
  }
  // Writable and configurable, so a browser or extension can still put its own in place.
  Object.defineProperty(document, 'modelContext', { value: context, configurable: true, writable: true })
  return context
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

/**
 * Declarative tools for the polyfill (native browsers read the form attributes themselves): one
 * tool per form[toolname][tooldescription]. Calling it fills the fields and focuses the form; it
 * submits only with toolautosubmit, otherwise the person does.
 */
export function formTools(root: ParentNode = document): PolyfillTool[] {
  return [...root.querySelectorAll<HTMLFormElement>('form[toolname][tooldescription]')].map((form) => {
    const fields = [...form.querySelectorAll<Field>('input[name], textarea[name], select[name]')].filter(
      (f) => !['hidden', 'submit', 'button', 'reset', 'file'].includes(f.type),
    )
    const label = (f: Field) =>
      f.getAttribute('toolparamdescription') ?? (f.labels?.[0]?.textContent ?? '').replace(/\s+/g, ' ').trim()
    const properties = Object.fromEntries(
      fields.map((f) => {
        const schema: Record<string, unknown> = { type: 'string' }
        const description = label(f)
        if (description) schema.description = description
        if (f instanceof HTMLSelectElement) schema.enum = [...f.options].map((o) => o.value)
        return [f.name, schema]
      }),
    )
    return {
      name: form.getAttribute('toolname')!,
      description: form.getAttribute('tooldescription')!,
      inputSchema: { type: 'object', properties, required: fields.filter((f) => f.required).map((f) => f.name) },
      async execute(input) {
        for (const field of fields) {
          const value = input[field.name]
          if (value === undefined || value === null) continue
          field.value = String(value)
          field.dispatchEvent(new Event('input', { bubbles: true }))
          field.dispatchEvent(new Event('change', { bubbles: true }))
        }
        form.scrollIntoView({ block: 'center' })
        ;(fields[0] ?? form).focus({ preventScroll: true })
        const auto = form.hasAttribute('toolautosubmit')
        if (auto) form.requestSubmit()
        return { content: [{ type: 'text', text: auto ? 'Form submitted.' : 'Form filled in. The person reviews and submits it.' }] }
      },
    }
  })
}
