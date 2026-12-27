import { readFileSync } from 'node:fs'
import { serve } from '@hono/node-server'
import { getConnInfo } from '@hono/node-server/conninfo'
import { serveStatic } from '@hono/node-server/serve-static'
import { type Context, Hono } from 'hono'
import { basicAuth } from 'hono/basic-auth'
import { bodyLimit } from 'hono/body-limit'
import { compress } from 'hono/compress'
import { etag } from 'hono/etag'
import { stream } from 'hono/streaming'
import { head } from './lib/head.ts'
import { documentOnly } from './lib/html.ts'
import { Limiter, visitor } from './lib/limit.ts'
import { backend, budget, generate } from './lib/model.ts'
import { normalizeUrl, readPage, UserError } from './lib/page.ts'
import { SYSTEM, userMessage } from './lib/prompt.ts'
import { Quota } from './lib/quota.ts'
import { starCount } from './lib/stars.ts'
import { type Event, Stats, statsPage } from './lib/stats.ts'
import { YEARS } from './public/years.js'

const { env } = process
const app = new Hono()

// All of these are off unless set, so a copy on your own machine has no limits.
const free = new Quota(Number(env.FREE_REBUILDS || 0), env.DATA_DIR)
const tries = new Limiter(free.max ? 60 : 0, 60 * 60_000)
const maxRunning = Number(env.MAX_RUNNING || Infinity)
let running = 0
// Two at a time for each visitor, so that nobody can take all the places.
const perVisitor = free.max ? 2 : Infinity
const runningFor = new Map<string, number>()

const stats = env.DATA_DIR ? new Stats(env.DATA_DIR) : null
function count(c: Context, e: Event) {
  try { stats?.record(who(c) + c.req.header('user-agent'), e) } catch (err) { console.error(err) }
}

// Requests that are turned away cost the sender nothing, so only a few from each visitor are written down.
const noted = new Limiter(10)
function turnedAway(c: Context, year: number, reason: string) {
  if (noted.full(who(c))) return
  noted.use(who(c))
  count(c, { name: 'turned away', year, reason })
}

/** Behind a proxy, CLIENT_IP_HEADER names the header that the proxy itself sets. */
const who = (c: Context) => visitor((env.CLIENT_IP_HEADER && c.req.header(env.CLIENT_IP_HEADER)) || getConnInfo(c).remote.address || '')

app.use(async (c, next) => {
  await next()
  c.header('x-content-type-options', 'nosniff')
  c.header('referrer-policy', 'strict-origin-when-cross-origin')
  // Rebuilt pages run in a sandboxed frame that inherits this policy, so it cannot restrict scripts or images.
  c.header('content-security-policy', "frame-ancestors 'none'; object-src 'none'")
  if (env.SITE_URL?.startsWith('https:')) c.header('strict-transport-security', 'max-age=31536000')
})

app.get('/healthz', (c) => c.text('ok'))
app.get('/api/stars', async (c) => { c.header('cache-control', 'public, max-age=600'); return c.json({ stars: await starCount() }) })

// What only the browser knows: that a person opened the page, or took the code.
const beacons = new Limiter(300)
app.post('/api/event', bodyLimit({ maxSize: 2000 }), async (c) => {
  if (!c.req.header('content-type')?.startsWith('application/json')) return c.body(null, 415)
  const body: any = await c.req.json().catch(() => null)
  const ip = who(c)
  if (!stats || !['view', 'download', 'copy'].includes(body?.name) || beacons.full(ip)) return c.body(null, 204)
  beacons.use(ip)
  let referrer
  try { const { hostname } = new URL(body.referrer); if (hostname !== new URL(c.req.url).hostname) referrer = hostname.slice(0, 100) } catch { /* none */ }
  count(c, { name: body.name, year: YEARS[body.year] ? Number(body.year) : undefined, referrer })
  return c.body(null, 204)
})

if (stats && env.STATS_PASSWORD) {
  const logins = new Limiter(20, 60 * 60_000)
  app.use('/stats', async (c, next) => {
    if (logins.full(who(c))) return c.text('Too many tries. Wait an hour.', 429)
    if (c.req.header('authorization')) {
      const undo = logins.use(who(c))
      await next()
      if (c.res.status !== 401) undo()
    } else await next()
  }, basicAuth({ username: 'admin', password: env.STATS_PASSWORD }))
  app.get('/stats', (c) => { c.header('cache-control', 'no-store'); return c.html(statsPage(stats.report(), budget)) })
}

// Newline-delimited JSON: {status} while waiting, {html} pieces, then {done} or {error, code}.
app.post('/api/rebuild', bodyLimit({ maxSize: 32_000, onError: (c) => c.json({ error: 'That request is too large.' }, 413) }), async (c) => {
  // Requiring JSON makes browsers preflight, so other sites cannot start a run from a visitor's tab.
  if (!c.req.header('content-type')?.startsWith('application/json')) return c.json({ error: 'Send JSON.' }, 415)
  const body: any = await c.req.json().catch(() => null)
  const year = Number(body?.year), style = Number(body?.style)
  if (typeof body?.url !== 'string' || body.url.length > 2000 || !YEARS[year]?.styles[style])
    return c.json({ error: 'Send a url, a year and a style.' }, 400)
  const previous = (Array.isArray(body.previous) ? body.previous : []).slice(-6).map((p: unknown) => String(p).slice(0, 300))

  // A visitor's own key is used for this one call. It is never stored or logged.
  const ownKey = c.req.header('x-anthropic-key')
  if (ownKey !== undefined && !/^sk-ant-[\w-]{20,300}$/.test(ownKey))
    return c.json({ error: 'That does not look like an Anthropic API key. They start with sk-ant-.', code: 'key' }, 400)

  const ip = who(c)
  if (tries.full(ip)) {
    turnedAway(c, year, 'too many tries')
    return c.json({ error: 'That is a lot of tries in one hour. Take a break and come back.' }, 429)
  }
  if (!ownKey && free.empty(ip)) {
    turnedAway(c, year, 'free rebuilds used')
    return c.json({ error: `You have used your ${free.max === 1 ? 'free rebuild' : `${free.max} free rebuilds`}.`, code: 'limit' }, 429)
  }
  const mine = runningFor.get(ip) ?? 0
  if (mine >= perVisitor) {
    turnedAway(c, year, 'two at a time')
    return c.json({ error: 'You already have two pages being rebuilt. Wait for one to finish.' }, 429)
  }
  if (running >= maxRunning) {
    turnedAway(c, year, 'too busy')
    return c.json({ error: 'A lot of people are rebuilding pages right now. Try again in a minute.', code: 'busy' }, 503)
  }
  running++
  runningFor.set(ip, mine + 1)
  tries.use(ip)
  const giveBack = ownKey ? () => {} : free.use(ip)

  const abort = new AbortController()
  c.req.raw.signal.addEventListener('abort', () => abort.abort())
  c.header('content-type', 'application/x-ndjson; charset=utf-8')
  c.header('cache-control', 'no-store')
  c.header('x-accel-buffering', 'no')
  return stream(c, async (s) => {
    s.onAbort(() => abort.abort())
    const send = (m: object) => s.write(JSON.stringify(m) + '\n')
    // Empty messages keep proxies from closing the connection while the model thinks.
    const beat = setInterval(() => { send({}).catch(() => {}) }, 10_000)
    const started = Date.now()
    let size = 0, asked = false, billed = false
    const styleName = YEARS[year].styles[style][0], seconds = () => Math.round((Date.now() - started) / 1000)
    try {
      const url = normalizeUrl(body.url)
      await send({ status: 'reading' })
      const page = await readPage(url, abort.signal)
      await send({ status: 'designing', title: page.title })
      const pass = documentOnly()
      asked = true
      for await (const text of generate(SYSTEM, userMessage(page.outline, { year, style, previous }), abort.signal, ownKey, () => { billed = true })) {
        const html = pass(text)
        if (html) { size += html.length; await send({ html }) }
      }
      if (abort.signal.aborted) throw abort.signal.reason
      if (size < 500) throw new UserError('The model returned no page. Regenerate to try again.')
      await send({ done: true })
      count(c, { name: 'done', year, style: styleName, seconds: seconds(), reason: ownKey && 'own key' })
      console.log(`${year} ${styleName}: ${(size / 1024).toFixed(1)} KB in ${seconds()}s`)
    } catch (e) {
      if (abort.signal.aborted) {
        if (!asked) giveBack()
        count(c, { name: 'stopped', year, style: styleName, seconds: seconds() })
        return
      }
      // A visitor who got no page keeps their turn, unless it cost money: a page can be
      // written so that the model never answers, and that must not be free to repeat.
      if (!billed) giveBack()
      const known = e instanceof UserError
      if (!known) console.error(e)
      count(c, { name: 'failed', year, style: styleName, reason: known ? (e.code ?? e.message.split('.')[0].replace(/reach \S+$/, 'reach the site')) : 'server error' })
      await send({ error: known ? e.message : 'Something broke on the way. Regenerate to try again.', code: known ? e.code : undefined })
    } finally {
      clearInterval(beat)
      running--
      const left = runningFor.get(ip)! - 1
      if (left) runningFor.set(ip, left)
      else runningFor.delete(ip)
      if (budget) console.log(`spent $${budget.spent.toFixed(2)} of $${budget.limit}`)
    }
  })
})

const page = () => readFileSync('public/index.html', 'utf8').replace('</head>', `${head(env)}</head>`)
const index = env.NODE_ENV === 'production' ? page() : null

app.use(compress(), etag())
app.use(async (c, next) => { await next(); if (c.res.ok) c.header('cache-control', 'no-cache') })
app.get('/', (c) => c.html(index ?? page()))
app.use('*', serveStatic({ root: './public' }))

const port = Number(env.PORT || 4195)
const server = serve({ fetch: app.fetch, port, hostname: env.HOST || '127.0.0.1' }, () => {
  console.log(`Dialback on http://localhost:${port} (${backend})`)
  if (budget) console.log(`spent $${budget.spent.toFixed(2)} of $${budget.limit}`)
})

// On a deploy, stop taking visitors but let pages that are being written finish.
process.on('SIGTERM', () => server.close(() => process.exit(0)))
