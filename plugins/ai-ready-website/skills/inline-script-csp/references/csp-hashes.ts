/**
 * CSP hashes for inline scripts. Run after the build: collect inlineScripts() from every HTML
 * file in the output folder, hash them with scriptHash(), and write withScriptHashes() into the
 * built headers file.
 */
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
/** Script types the browser executes, and CSP therefore governs. JSON and JSON-LD are data. */
const EXECUTABLE = new Set(['', 'module', 'text/javascript', 'application/javascript'])
const attr = (attrs: string, name: string) =>
  new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(attrs)

/** Bodies of the executable inline scripts in an HTML document, exactly as the browser hashes them. */
export function inlineScripts(html: string): string[] {
  const bodies: string[] = []
  for (const [, attrs = '', body = ''] of html.matchAll(SCRIPT)) {
    if (attr(attrs, 'src') || !body) continue
    const type = attr(attrs, 'type')
    const value = (type?.[1] ?? type?.[2] ?? type?.[3] ?? '').trim().toLowerCase()
    if (EXECUTABLE.has(value)) bodies.push(body)
  }
  return bodies
}

export const scriptHash = (body: string) => `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`

/** Adds the hashes (deduplicated, sorted) after script-src 'self'. Throws if there is no such policy. */
export function withScriptHashes(headers: string, hashes: Iterable<string>): string {
  const pattern = /^(\s*Content-Security-Policy:.*\bscript-src 'self')/m
  if (!pattern.test(headers)) throw new Error("headers: no Content-Security-Policy with script-src 'self' found")
  const list = [...new Set(hashes)].sort()
  return list.length ? headers.replace(pattern, `$1 ${list.join(' ')}`) : headers
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return htmlFiles(path)
    return name.endsWith('.html') ? [path] : []
  })
}

/** Post-build step, e.g. `node --experimental-strip-types csp-hashes.ts dist`. */
export function addHashes(outDir: string, headersFile = join(outDir, '_headers')) {
  const hashes = htmlFiles(outDir).flatMap((file) => inlineScripts(readFileSync(file, 'utf8')).map(scriptHash))
  writeFileSync(headersFile, withScriptHashes(readFileSync(headersFile, 'utf8'), hashes))
  return new Set(hashes).size
}
