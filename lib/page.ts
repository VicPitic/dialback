// Turns a URL into a compact outline of what the landing page says and shows.
import { lookup as dnsLookup } from 'node:dns'
import { BlockList, isIP } from 'node:net'
import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Worker } from 'node:worker_threads'
import { Agent, fetch } from 'undici'
import type { Outline } from './outline.ts'

/** An error whose message is written for the visitor. */
export class UserError extends Error {
  code?: string
  constructor(message: string, code?: string) { super(message); this.code = code }
}

export interface Page { url: string; title: string; outline: string }

// ── Safe fetching ───────────────────────────────────────────────────────────
// The URL comes from a visitor, so never let it reach this machine or its network.

const blocked = new BlockList()
for (const [net, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3],
] as const) blocked.addSubnet(net, bits, 'ipv4')
// The last five carry an IPv4 address inside, which could be a private one.
for (const [net, bits] of [['fc00::', 7], ['fe80::', 10], ['fec0::', 10], ['ff00::', 8],
  ['::', 96], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['2001::', 32], ['2002::', 16]] as const)
  blocked.addSubnet(net, bits, 'ipv6')

export const isPrivate = (ip: string) => blocked.check(ip, isIP(ip) === 6 ? 'ipv6' : 'ipv4')

const agent = new Agent({
  connect: {
    timeout: 10_000,
    // Checked at connect time, so a DNS answer cannot change between check and use.
    lookup(host, opts, cb) {
      dnsLookup(host, { ...opts, all: true }, (err, addrs) => {
        if (err) return cb(err, '', 4)
        if (!addrs.length || addrs.some((a) => isPrivate(a.address)))
          return cb(new UserError('That address is not on the public internet.'), '', 4)
        if (opts.all) return (cb as Function)(null, addrs)
        cb(null, addrs[0].address, addrs[0].family)
      })
    },
  },
})

export function normalizeUrl(input: string): string {
  const raw = input.trim()
  let url: URL
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    throw new UserError('That does not look like a web address. Try something like stripe.com.')
  }
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || (!isIP(host) && !host.includes('.')))
    throw new UserError('That does not look like a web address. Try something like stripe.com.')
  if (isIP(host) && isPrivate(host)) throw new UserError('That address is not on the public internet.')
  url.hash = ''
  if (url.href.length > 2000) throw new UserError('That address is too long.')
  return url.href
}

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
const MAX_BYTES = 6_000_000, MAX_SHEET_BYTES = 1_000_000
// For the page, its redirects and its stylesheets together, so a slow site cannot hold a place for long.
const READ_TIME = 25_000

export async function get(start: string, signal: AbortSignal, accept = 'text/html,application/xhtml+xml', max = MAX_BYTES) {
  // Every address is checked here, because a bare IP address never reaches the lookup above.
  let url = normalizeUrl(start)
  for (let hop = 0; hop < 6; hop++) {
    const res = await fetch(url, {
      dispatcher: agent, redirect: 'manual',
      signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
      headers: { 'user-agent': UA, accept, 'accept-language': 'en;q=0.9,*;q=0.5' },
    })
    const next = res.headers.get('location')
    if (res.status >= 300 && res.status < 400 && next) {
      await res.body?.cancel()
      url = normalizeUrl(new URL(next, url).href)
      continue
    }
    const chunks: Uint8Array[] = []
    let size = 0
    for await (const c of res.body ?? []) {
      chunks.push(c)
      if ((size += c.length) > max) break
    }
    return { url, status: res.status, type: res.headers.get('content-type') ?? '', text: Buffer.concat(chunks).toString('utf8') }
  }
  throw new UserError('That page redirects in circles.')
}

// Pages that only exist after JavaScript runs: use a local headless Chrome if there is one.
// Chrome makes its own requests, outside the address check above. Fine on your own machine,
// not on a public server, so the Docker image leaves it out.
const CHROME = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((p) => p && existsSync(p))

async function renderInChrome(url: string, signal: AbortSignal): Promise<string> {
  if (!CHROME) return ''
  const profile = await mkdtemp(join(tmpdir(), 'dialback-chrome-'))
  try {
    return await new Promise<string>((resolve) => {
      execFile(CHROME, [
        '--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', `--user-data-dir=${profile}`,
        `--user-agent=${UA}`, '--window-size=1440,1000', '--virtual-time-budget=9000', '--dump-dom', url,
      ], { timeout: 30_000, maxBuffer: 20_000_000, signal, killSignal: 'SIGKILL' }, (_e, out) => resolve(out ?? ''))
    })
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 3 }).catch(() => {})
  }
}

// ── Reading ─────────────────────────────────────────────────────────────────

// Each thread may use up to 512 MB, so only a few run at once and the rest wait their turn.
const MAX_THREADS = 6
let threads = 0
const waiting: (() => void)[] = []

/** Works in a separate thread with limits, so a hostile page cannot freeze or crash the server. */
async function apart<T>(workerData: object, ms: number): Promise<T> {
  if (threads < MAX_THREADS) threads++
  else await new Promise<void>((go) => waiting.push(go)) // takes over the place of the one that ends
  try { return await inThread<T>(workerData, ms) } finally {
    const next = waiting.shift()
    if (next) next()
    else threads--
  }
}

function inThread<T>(workerData: object, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./outline.worker.ts', import.meta.url), {
      workerData, env: {}, resourceLimits: { maxOldGenerationSizeMb: 512 },
    })
    const fail = () => { clearTimeout(timer); worker.terminate(); reject(new UserError('That page is too tangled to read. Try another address.')) }
    const timer = setTimeout(fail, ms)
    worker.once('message', (o) => { clearTimeout(timer); worker.terminate(); resolve(o) })
    worker.once('error', fail)
  })
}
export const parse = (html: string, base: string, ms = 8000) => apart<Outline>({ html, base }, ms)
const colorsOf = (css: string) => apart<string[]>({ css }, 3000).catch(() => [])

const cache = new Map<string, { at: number; page: Page }>()

export async function readPage(url: string, signal: AbortSignal): Promise<Page> {
  const hit = cache.get(url)
  if (hit && Date.now() - hit.at < 15 * 60_000) return hit.page

  const inTime = AbortSignal.any([signal, AbortSignal.timeout(READ_TIME)])
  let res
  try {
    res = await get(url, inTime)
  } catch (e: any) {
    if (signal.aborted) throw e
    for (let c = e; c; c = c.cause) if (c instanceof UserError) throw c
    throw new UserError(`Could not reach ${new URL(url).hostname}. Check the address and try again.`)
  }
  if (res.status === 404) throw new UserError('That page returned a 404. Check the address and try again.')
  if (res.status < 400 && res.type && !/html|xml/.test(res.type)) throw new UserError('That address is a file, not a web page.')

  let base = res.url
  let o = await parse(res.text, base)
  if (res.status >= 400 || o.words < 400) {
    const rendered = await renderInChrome(base, signal)
    const r = rendered ? await parse(rendered, base) : null
    if (r && r.words > (res.status >= 400 ? 0 : o.words)) o = r
    else if (res.status >= 400) o.words = 0
  }
  if (o.words < 80 || /^(just a moment|attention required|access denied)/i.test(o.title))
    throw new UserError('There was too little text to read on that page. It may block automated visitors, or need JavaScript to show anything. Try another address.')

  const sheets = await Promise.all(o.sheets.map((s) => get(s, inTime, 'text/css', MAX_SHEET_BYTES).then((r) => (r.status < 400 ? r.text : ''), () => '')))
  const colors = await colorsOf([o.css, ...sheets].join('\n'))
  const page: Page = {
    url: base, title: o.title,
    outline: [
      `url: ${base}`, `title: ${o.title}`,
      o.description && `description: ${o.description}`,
      (o.theme || colors.length) && `brand colours, most used first: ${[o.theme, ...colors].filter(Boolean).join(' ')}`,
      o.social && `social image: ${o.social}`,
      o.logo && `logo svg: ${o.logo}`,
      '', o.body,
    ].filter((l) => typeof l === 'string').join('\n'),
  }
  if (cache.size > 200) cache.delete(cache.keys().next().value!)
  cache.set(url, { at: Date.now(), page })
  return page
}
