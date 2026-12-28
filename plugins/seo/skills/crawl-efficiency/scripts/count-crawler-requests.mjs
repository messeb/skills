// Opens pages like a crawler that executes JavaScript: fresh profile, scripted scrolling, no real
// input. Prints all requests to the site's own origin, grouped, including the service worker's.
//
// Usage: node count-crawler-requests.mjs https://www.example.com / /blog /blog/some-article
// Needs playwright-core (or playwright) in the current project. Uses the installed Chrome;
// set CHROME_PATH for another Chromium browser.
import { createRequire } from 'node:module'
import { join } from 'node:path'

const [origin, ...paths] = process.argv.slice(2)
if (!origin) {
  console.error('Usage: node count-crawler-requests.mjs https://www.example.com [path ...]')
  process.exit(2)
}
const base = new URL(origin).origin
// Older Playwright versions report service worker requests only with this variable, set before loading.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS ??= '1'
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

function group(request) {
  const { pathname } = new URL(request.url())
  const type = request.resourceType()
  if (/(^|\/)(sw|service-worker)\.js$|\/workbox-[^/]*\.js$/.test(pathname)) return 'worker'
  if (/_payload\.json$|\/_next\/data\/|__data\.json$|\.rsc$/.test(pathname)) return 'data files'
  if (/\.(m?js|css)$/.test(pathname)) return 'scripts and styles'
  if (/\.(png|jpe?g|webp|avif|svg|ico|gif|woff2?)$/.test(pathname)) return 'images and fonts'
  if (type === 'document' || !/\.[a-z0-9]+$/i.test(pathname)) return 'documents'
  return 'other'
}

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
try {
  const context = await browser.newContext()
  const seen = []
  // On the context, not the page, so that requests of the service worker are counted too.
  context.on('request', (r) => r.url().startsWith(base) && seen.push({ group: group(r), path: new URL(r.url()).pathname }))
  const page = await context.newPage()
  const opened = paths.length ? paths : ['/']
  for (const path of opened) {
    const before = seen.length
    await page.goto(base + path, { waitUntil: 'load' })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(4000)
    console.log(`${path}: ${seen.length - before} requests`)
  }
  // A worker that was just installed can still be busy with its precache.
  const registered = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return []
    return (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope)
  })
  if (registered.length) await page.waitForTimeout(15000)

  const groups = Map.groupBy(seen, (r) => r.group)
  console.log(`\nBrowser ${browser.version()}, ${opened.length} page(s), ${seen.length} requests in total`)
  for (const [name, requests] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    const examples = [...new Set(requests.map((r) => r.path))].slice(0, 3).join('  ')
    console.log(`${name.padEnd(20)} ${String(requests.length).padStart(5)}   ${examples}`)
  }
  console.log(`\nService worker registered without input: ${registered.length ? `yes (${registered.join(', ')})` : 'no'}`)
  if (registered.length) console.log('The worker may still be downloading, so the real number can be higher.')
} finally {
  await browser.close()
}
