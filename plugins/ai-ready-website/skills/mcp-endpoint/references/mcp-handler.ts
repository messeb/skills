/**
 * Stateless MCP over Streamable HTTP: one JSON-RPC message per POST, one JSON response.
 * Pure: the host (edge worker, serverless function) parses the body, checks size and the
 * MCP-Protocol-Version header, and passes `run`, which calls the shared tool core.
 *
 * Verify the protocol versions against modelcontextprotocol.io before shipping.
 */

/** Newest first; an unknown requested version gets the newest. */
export const MCP_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'] as const
export const MCP_SERVER_VERSION = '1.0.0'
export const MCP_MAX_BODY = 64 * 1024

type Id = string | number | null
interface JsonRpcRequest {
  jsonrpc: '2.0'
  id?: Id
  method: string
  params?: Record<string, unknown>
}

export const ERRORS = { parse: -32700, invalidRequest: -32600, methodNotFound: -32601, invalidParams: -32602 } as const

const error = (id: Id, code: number, message: string) => ({ jsonrpc: '2.0' as const, id, error: { code, message } })
const ok = (id: Id, result: unknown) => ({ jsonrpc: '2.0' as const, id, result })

function isRequest(value: unknown): value is JsonRpcRequest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const v = value as Record<string, unknown>
  const id = v.id
  return (
    v.jsonrpc === '2.0' &&
    typeof v.method === 'string' &&
    (id === undefined || id === null || typeof id === 'string' || typeof id === 'number') &&
    (v.params === undefined || (typeof v.params === 'object' && v.params !== null && !Array.isArray(v.params)))
  )
}

export function negotiateVersion(requested: unknown): string {
  return typeof requested === 'string' && (MCP_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
    ? requested
    : MCP_PROTOCOL_VERSIONS[0]
}

export function supportedVersionHeader(value: string | null): boolean {
  return value === null || (MCP_PROTOCOL_VERSIONS as readonly string[]).includes(value)
}

export interface McpServer {
  name: string
  description: string
  tools: readonly { name: string }[]
  run(name: string, args: unknown): Promise<unknown>
}

export interface McpReply {
  status: number
  /** JSON-RPC response, or undefined for 202 Accepted. */
  body?: unknown
}

export async function handleMcp(message: unknown, server: McpServer): Promise<McpReply> {
  if (Array.isArray(message))
    return { status: 400, body: error(null, ERRORS.invalidRequest, 'Batch requests are not supported.') }
  if (!isRequest(message)) {
    const v = message as Record<string, unknown> | null
    if (v && typeof v === 'object' && v.jsonrpc === '2.0' && ('result' in v || 'error' in v)) return { status: 202 }
    return { status: 400, body: error(null, ERRORS.invalidRequest, 'Invalid JSON-RPC request.') }
  }
  const { id, method, params = {} } = message
  if (id === undefined) return { status: 202 } // notification, e.g. notifications/initialized

  switch (method) {
    case 'initialize':
      return {
        status: 200,
        body: ok(id, {
          protocolVersion: negotiateVersion(params.protocolVersion),
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: server.name, title: server.name, version: MCP_SERVER_VERSION },
          instructions: server.description,
        }),
      }
    case 'ping':
      return { status: 200, body: ok(id, {}) }
    case 'tools/list':
      return { status: 200, body: ok(id, { tools: server.tools }) }
    case 'tools/call': {
      if (typeof params.name !== 'string')
        return { status: 200, body: error(id, ERRORS.invalidParams, 'params.name is required.') }
      if (!server.tools.some((t) => t.name === params.name))
        return { status: 200, body: error(id, ERRORS.invalidParams, `Unknown tool: ${params.name}`) }
      return { status: 200, body: ok(id, await server.run(params.name, params.arguments ?? {})) }
    }
    default:
      return { status: 200, body: error(id, ERRORS.methodNotFound, `Method not found: ${method}`) }
  }
}

/** Host side, e.g. in a fetch handler. */
export const MCP_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type, mcp-protocol-version, mcp-session-id',
  'access-control-allow-methods': 'POST, OPTIONS',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex',
}

export async function mcpResponse(request: Request, server: McpServer): Promise<Response> {
  const rpcError = (status: number, code: number, message: string) =>
    Response.json({ jsonrpc: '2.0', id: null, error: { code, message } }, { status, headers: MCP_HEADERS })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: MCP_HEADERS })
  if (request.method !== 'POST')
    return new Response('Method Not Allowed', { status: 405, headers: { ...MCP_HEADERS, allow: 'POST, OPTIONS' } })
  if (!supportedVersionHeader(request.headers.get('mcp-protocol-version')))
    return rpcError(400, ERRORS.invalidRequest, 'Unsupported MCP-Protocol-Version.')
  const text = await request.text()
  if (text.length > MCP_MAX_BODY) return rpcError(413, ERRORS.invalidRequest, 'Request too large.')
  let message: unknown
  try {
    message = JSON.parse(text)
  } catch {
    return rpcError(400, ERRORS.parse, 'Parse error.')
  }
  try {
    const reply = await handleMcp(message, server)
    if (reply.body === undefined) return new Response(null, { status: reply.status, headers: MCP_HEADERS })
    return Response.json(reply.body, { status: reply.status, headers: MCP_HEADERS })
  } catch {
    return rpcError(500, -32603, 'Internal error.')
  }
}
