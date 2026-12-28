// Checks WebMCP on a live site in Chrome without flags: origin trial tokens, API address, tools per
// page, and optionally one tool call.
//
// Usage: node verify-webmcp.mjs https://www.example.com [path ...] [--call <tool> '<json input>']
// Only call tools that read. Exit code: 0 tools found on every page, 1 otherwise, 2 wrong usage.
// Needs playwright-core (or playwright) in the current project. Set CHROME_PATH for another browser.
import { createRequire } from 'node:module'
import { join } from 'node:path'

const args = process.argv.slice(2)
const callAt = args.indexOf('--call')
const call = callAt >= 0 ? args.splice(callAt) : []
const [origin, ...paths] = args
if (!origin || (callAt >= 0 && !call[1])) {
  console.error("Usage: node verify-webmcp.mjs https://www.example.com [path ...] [--call <tool> '<json input>']")
  process.exit(2)
}
const base = new URL(origin).origin
const input = JSON.parse(call[2] ?? '{}')
const require = createRequire(join(process.cwd(), 'package.json'))
let chromium
for (const name of ['playwright-core', 'playwright', '@playwright/test']) {
  try {
    chromium ??= require(name).chromium
  } catch {
    // Not installed: try the next name.
  }
}
if (!chromium) {
  console.error('playwright-core not found. Run this in a project that has it: npm i -D playwright-core')
  process.exit(2)
}

/** Token: version (1 byte), signature (64), length (4), then JSON. */
function readToken(token) {
  try {
    const bytes = Buffer.from(token, 'base64')
    const data = JSON.parse(bytes.subarray(69, 69 + bytes.readUInt32BE(65)).toString())
    const expiry = new Date(data.expiry * 1000)
    const state = expiry < new Date() ? 'EXPIRED' : 'valid'
    const host = new URL(data.origin).host
    const here = new URL(base).host
    const matches = host === here || (data.isSubdomain && here.endsWith(`.${host}`))
    return `${data.feature}, ${data.origin}, ${state} until ${expiry.toISOString().slice(0, 10)}${matches ? '' : ', OTHER ORIGIN'}`
  } catch {
    return 'not readable'
  }
}

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
let missing = false
try {
  console.log(`Browser ${browser.version()}, no flags, fresh profile\n`)
  const page = await browser.newPage()
  page.on('pageerror', (error) => console.log(`  page error: ${error.message}`))
  for (const path of paths.length ? paths : ['/']) {
    const response = await page.goto(base + path, { waitUntil: 'load' })
    await page.waitForTimeout(3000)
    const header = response?.headers()['origin-trial']
    const result = await page.evaluate(async () => {
      const addresses = {
        'window.toolManager': window.toolManager,
        'document.modelContext': document.modelContext,
        'navigator.modelContext': navigator.modelContext,
      }
      const tokens = [...document.querySelectorAll('meta[http-equiv="origin-trial" i]')].map((m) => m.content)
      const found = Object.keys(addresses).filter((key) => addresses[key])
      const reader = Object.values(addresses).find((api) => typeof api?.getTools === 'function')
      const tools = reader ? (await reader.getTools()).map((tool) => tool.name) : []
      return { tokens, found, tools }
    })
    console.log(path)
    for (const token of [...result.tokens, ...(header ? header.split(/,\s*/) : [])]) console.log(`  token: ${readToken(token)}`)
    console.log(`  API: ${result.found.join(', ') || 'none of the three addresses'}`)
    console.log(`  tools (${result.tools.length}): ${result.tools.join(', ') || '-'}`)
    if (!result.tools.length) missing = true

    if (call[1] && result.tools.includes(call[1])) {
      const answer = await page.evaluate(
        async ([name, data]) => {
          const api = [window.toolManager, document.modelContext, navigator.modelContext].find((a) => a?.executeTool)
          if (!api) return 'this browser has no executeTool'
          try {
            const tool = (await api.getTools()).find((t) => t.name === name)
            return JSON.stringify(await api.executeTool(tool, data))
          } catch (error) {
            return `failed: ${error}`
          }
        },
        [call[1], input],
      )
      console.log(`  ${call[1]}(${JSON.stringify(input)}): ${String(answer).slice(0, 400)}`)
    } else if (call[1]) {
      console.log(`  ${call[1]}: not on this page`)
    }
  }
} finally {
  await browser.close()
}
process.exitCode = missing ? 1 : 0
