import { FIRST, LAST, YEARS } from './years.js'

const $ = (id) => document.getElementById(id)
const el = Object.fromEntries(['stage', 'year', 'numeral', 'roll', 'captionTitle', 'captionText', 'status', 'ticker', 'page', 'code', 'form', 'dial', 'ticks',
  'needle', 'range', 'tools', 'prev', 'next', 'takeCount', 'takeStyle', 'toggle', 'copy', 'download', 'full', 'url', 'error', 'keys', 'keysForm', 'keysTitle', 'keysText', 'key', 'keyError', 'keyOpen', 'keyForget', 'keyClose', 'go', 'goLabel', 'stars'].map((id) => [id, $(id)]))

// Counts visits and downloads on this same server, and only if it keeps stats (lib/stats.ts).
const count = (name, props) => navigator.sendBeacon?.('api/event', new Blob([JSON.stringify({ name, ...props })], { type: 'application/json' }))

/* ── State ──────────────────────────────────────────────────────────────────
 * takes: every finished page {id, url, year, style, html}
 * job:   the one being written, same shape plus {phase, started, abort}
 * What is on stage follows from the address, the year, and the picked take. */
const STORE = 'dialback.takes'
const params = new URLSearchParams(location.search)
const inRange = (y) => Number.isInteger(y) && y >= FIRST && y <= LAST
let takes = load()
let job = null
let year = inRange(Number(params.get('year'))) ? Number(params.get('year')) : 2007
let showCode = false
const picked = new Map() // `${url} ${year}` → take id

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) ?? [] } catch { return [] }
}
function save() {
  // Pages are large, so when storage is full the oldest ones go first.
  for (let keep = takes.slice(-40); keep.length; keep = keep.slice(1)) {
    try { localStorage.setItem(STORE, JSON.stringify(keep)); return } catch { /* try fewer */ }
  }
}

const address = () => el.url.value.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase()
const keyOf = (t) => `${t.url} ${t.year}`
const here = () => `${address()} ${year}`
const takesHere = () => takes.filter((t) => keyOf(t) === here())
const jobHere = () => (job && keyOf(job) === here() ? job : null)
const styleName = (t) => YEARS[t.year].styles[t.style][0]
function takeOnStage() {
  const list = takesHere()
  return list.find((t) => t.id === picked.get(here())) ?? list.at(-1)
}

/* ── Preview ────────────────────────────────────────────────────────────────
 * The page streams into a sandboxed frame with document.write, so it assembles
 * on stage as it is written. A MessagePort survives document.open(). */
const SHELL = `<script>addEventListener('message',e=>{const p=e.ports[0];if(!p)return;let on=false;p.onmessage=({data})=>{
if(!on){on=true;document.open();document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented)return;e.preventDefault();
const h=a.getAttribute('href');if(h[0]==='#'){const t=h.length>1&&document.getElementById(decodeURIComponent(h.slice(1)));t?t.scrollIntoView():scrollTo(0,0)}else if(/^(https?:|mailto:|tel:)/i.test(a.href))open(a.href,'_blank','noopener')});
document.addEventListener('submit',e=>e.preventDefault())}
if(data.html)document.write(data.html);if(data.end)document.close()}},{once:true})<\/script>`
const frame = { id: null, sent: 0, port: null, ended: false }

function paint(doc, ended) {
  if (frame.id !== doc.id) {
    const { port1, port2 } = new MessageChannel()
    frame.port?.close()
    Object.assign(frame, { id: doc.id, sent: 0, port: port1, ended: false })
    el.page.onload = () => { el.page.onload = null; el.page.contentWindow.postMessage(0, '*', [port2]) }
    el.page.srcdoc = `${SHELL}<!-- ${doc.id} -->`
  }
  if (doc.html.length > frame.sent) frame.port.postMessage({ html: doc.html.slice(frame.sent) })
  frame.sent = doc.html.length
  if (ended && !frame.ended) { frame.ended = true; frame.port.postMessage({ end: true }) }
}

/** Frames ignore the viewport tag, so shrink fixed-width pages here the way a phone would. */
function fitPage(html) {
  const width = Number(html.match(/<meta[^>]+viewport[^>]+width=(\d{3,4})/i)?.[1]) || 0
  const box = el.stage.getBoundingClientRect(), scale = width > box.width ? box.width / width : 1
  Object.assign(el.page.style, scale === 1
    ? { width: '', height: '', transform: '' }
    : { width: `${width}px`, height: `${box.height / scale}px`, transform: `scale(${scale})` })
}

/** True once the stream has something worth looking at after <body>. */
const hasBody = (html) => { const at = html.search(/<body[\s>]/i); return at > 0 && html.length - at > 900 }

/* ── Render ─────────────────────────────────────────────────────────────── */
function setText(node, text) { if (node.textContent !== text) node.textContent = text }

function fitNumeral() {
  el.numeral.style.fontSize = '200px'
  const box = el.stage.getBoundingClientRect()
  const scale = Math.min((box.width * 0.86) / el.numeral.offsetWidth, (box.height * 0.74) / el.numeral.offsetHeight)
  el.numeral.style.fontSize = `${Math.floor(200 * scale)}px`
}

/* While a page is being made, the year turns like a dial. Each digit is a strip that
 * starts and ends on the right number, drawn in the look of its year. Only transforms
 * move, so the turn stays smooth while the page is streaming in. */
const STRIP = 4, TURN = 3000
let turning = []
function turn(on) {
  if (!on) {
    // Let the turn in progress land before the still numeral comes back.
    const ending = turning
    turning = []
    for (const a of ending) a.effect.updateTiming({ iterations: (a.effect.getComputedTiming().currentIteration ?? 0) + 1 })
    if (ending.length) Promise.allSettled(ending.map((a) => a.finished)).then(() => { if (!turning.length) still() })
    return
  }
  el.roll.style.fontSize = el.numeral.style.fontSize
  if (turning.length && el.roll.dataset.of === String(year)) return
  still()
  el.roll.dataset.of = year
  const face = document.createElement('div')
  face.className = 'face'
  face.append(...[...String(year)].map((digit) => {
    const strip = document.createElement('span')
    strip.className = 'strip'
    for (let i = 0; i < STRIP; i++) {
      const n = document.createElement('span')
      n.className = 'numeral'
      n.style.setProperty('--at', i)
      n.textContent = i === STRIP - 1 ? digit : (Number(digit) + i) % 10
      strip.append(n)
    }
    return strip
  }))
  // Shown only in the years that had reflections.
  const mirror = face.cloneNode(true)
  mirror.classList.add('mirror')
  el.roll.append(face, mirror)
  el.roll.hidden = false
  el.numeral.style.visibility = 'hidden'
  turning = [face, mirror].flatMap((side) => [...side.children].map((strip, i) => strip.animate(
    { transform: [`translateY(calc(var(--pitch) * ${1 - STRIP}))`, 'translateY(0)'] },
    { duration: TURN, delay: i * 140, iterations: Infinity, fill: 'backwards', easing: 'cubic-bezier(.65, 0, .35, 1)' },
  )))
}
function still() {
  for (const a of turning) a.cancel()
  turning = []
  el.roll.hidden = true
  el.roll.replaceChildren()
  el.numeral.style.visibility = ''
}
const calm = matchMedia('(prefers-reduced-motion: reduce)')

let drawnYear = null
function render() {
  const live = jobHere(), take = live ? null : takeOnStage(), doc = live ?? take
  const visible = Boolean(take || (live && hasBody(live.html)))

  if (drawnYear !== year) {
    el.stage.dataset.year = year
    setText(el.numeral, String(year))
    el.range.value = year
    el.needle.style.transform = `translateX(calc(var(--cell) * ${year - FIRST}))`
    fitNumeral()
    drawnYear = year
    if (!live) still()
  }
  const waiting = Boolean(live) && !visible
  if (waiting && !calm.matches) turn(true)
  else if (turning.length) turn(false)
  el.year.classList.toggle('waiting', waiting)
  el.dial.classList.toggle('busy', Boolean(job))
  const made = new Set(takes.filter((t) => t.url === address()).map((t) => t.year))
  for (const tick of el.ticks.children) {
    const y = Number(tick.dataset.y)
    tick.classList.toggle('now', y === year)
    tick.classList.toggle('made', made.has(y))
  }

  // Caption: the year's note, or the brief being worked on.
  const [name, brief] = live ? YEARS[year].styles[live.style] : ['', YEARS[year].note]
  setText(el.captionTitle, name)
  setText(el.captionText, brief)
  const secs = live ? Math.round((Date.now() - live.started) / 1000) : 0
  setText(el.status, !live ? '' : live.phase === 'reading' ? `Reading ${live.url}…` : live.html ? 'Writing the page…' : 'Designing…')
  el.status.dataset.secs = secs
  setText(el.ticker, live?.html ? live.html.slice(-160).replace(/\s+/g, ' ') : live ? `${secs}s` : '')

  // Page and code
  if (doc && visible) { fitPage(doc.html); paint(doc, Boolean(take)) }
  el.page.classList.toggle('on', visible)
  el.code.hidden = !(showCode && doc?.html)
  if (!el.code.hidden && el.code.textContent.length !== doc.html.length) el.code.textContent = doc.html
  el.year.inert = visible

  // Console
  document.body.classList.toggle('has-page', visible)
  el.tools.hidden = !visible
  if (visible) {
    const list = takesHere(), at = live ? list.length : list.indexOf(take), total = list.length + (live ? 1 : 0)
    setText(el.takeCount, live ? `${(live.html.length / 1024).toFixed(0)} KB` : `${at + 1} of ${total}`)
    setText(el.takeStyle, styleName(doc))
    el.prev.disabled = Boolean(live) || at <= 0
    el.next.disabled = Boolean(live) || at >= total - 1
    for (const b of [el.copy, el.download]) b.disabled = Boolean(live)
    el.toggle.setAttribute('aria-pressed', String(showCode))
  }
  setText(el.goLabel, job ? 'Stop' : take ? 'Regenerate' : `Rebuild in ${year}`)
  el.go.classList.toggle('busy', Boolean(job))
}

let queued = false
function schedule() {
  if (queued) return
  queued = true
  requestAnimationFrame(() => { queued = false; render() })
}

/* ── Generate ───────────────────────────────────────────────────────────── */
function pickStyle(list) {
  const all = YEARS[year].styles.map((_, i) => i)
  const fresh = all.filter((i) => !list.some((t) => t.style === i))
  const pool = fresh.length ? fresh : all.filter((i) => i !== list.at(-1)?.style)
  return pool[Math.floor(Math.random() * pool.length)]
}

function fail(message, code) {
  // Out of free rebuilds, or a key that was turned down: both are settled in the key dialog.
  if (code === 'limit' || code === 'budget' || code === 'key') { askForKey(message, code); return }
  setText(el.error, message)
  el.error.hidden = false
  el.url.setAttribute('aria-invalid', 'true')
}
function clearError() {
  el.error.hidden = true
  el.url.removeAttribute('aria-invalid')
}

async function rebuild() {
  clearError()
  const url = address()
  if (!url) { fail('Enter the address of a landing page first.'); el.url.focus(); return }
  const list = takesHere()
  const mine = job = {
    id: crypto.randomUUID(), url, year, style: pickStyle(list), html: '',
    phase: 'reading', started: Date.now(), abort: new AbortController(),
  }
  showCode = false
  // Called on the prototype because analytics scripts wrap history.replaceState to count page views.
  History.prototype.replaceState.call(history, null, '', `?${new URLSearchParams({ url, year })}`)
  const clock = setInterval(schedule, 1000)
  schedule()
  try {
    const res = await fetch('api/rebuild', {
      method: 'POST', signal: mine.abort.signal, headers: { 'content-type': 'application/json', ...(ownKey && { 'x-anthropic-key': ownKey }) },
      body: JSON.stringify({
        url: el.url.value.trim(), year, style: mine.style,
        previous: list.map((t) => `${styleName(t)}: ${t.html.match(/<!--\s*layout:\s*([\s\S]*?)-->/i)?.[1].trim() ?? ''}`),
      }),
    })
    if (!res.ok) {
      const { error, code } = await res.json().catch(() => ({}))
      throw Object.assign(new Error(error ?? 'The server did not answer. Try again.'), { code })
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
    let rest = '', done = false
    while (true) {
      const { value, done: closed } = await reader.read()
      if (closed) break
      const lines = (rest + value).split('\n')
      rest = lines.pop()
      for (const line of lines) {
        const m = JSON.parse(line)
        if (m.error) throw Object.assign(new Error(m.error), { code: m.code })
        if (m.status) mine.phase = m.status
        if (m.html) mine.html += m.html
        if (m.done) done = true
      }
      schedule()
    }
    if (!done) throw new Error('The connection dropped before the page was finished. Try again.')
    const { id, style, html } = mine
    takes.push({ id, url, year: mine.year, style, html })
    picked.set(keyOf(mine), id)
    save()
  } catch (e) {
    if (e.name !== 'AbortError') fail(e instanceof TypeError ? 'The connection was lost. Try again.' : e.message, e.code)
  } finally {
    clearInterval(clock)
    if (job === mine) job = null
    schedule()
  }
}

/* ── Own key ────────────────────────────────────────────────────────────────
 * Kept for this tab only. The rebuilt pages run in a frame that cannot read it. */
const KEY = 'dialback.key'
let ownKey = sessionStorage.getItem(KEY) ?? ''
let resume = false // carry on with the rebuild that was turned away

function setKey(value) {
  ownKey = value
  if (value) sessionStorage.setItem(KEY, value)
  else sessionStorage.removeItem(KEY)
  setText(el.keyOpen, value ? 'Using your key' : 'Use your own key')
}
function askForKey(message, code) {
  const rejected = code === 'key'
  if (rejected) setKey('')
  resume = Boolean(code)
  setText(el.keysTitle, code && !rejected ? message : 'Use your own API key')
  setText(el.keyError, rejected ? message : '')
  el.keyError.hidden = !rejected
  el.key.toggleAttribute('aria-invalid', rejected)
  el.key.value = ownKey
  el.keyForget.hidden = !ownKey
  if (!el.keys.open) el.keys.showModal()
  el.key.focus()
}
el.keyOpen.hidden = !document.querySelector('meta[name="limited"]')
setKey(ownKey)
el.keyOpen.addEventListener('click', () => askForKey())
el.keyClose.addEventListener('click', () => el.keys.close())
el.keyForget.addEventListener('click', () => { setKey(''); el.keys.close() })
el.keys.addEventListener('click', (e) => { if (e.target === el.keys) el.keys.close() })
el.keysForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const value = el.key.value.trim()
  if (!/^sk-ant-[\w-]{20,300}$/.test(value)) {
    setText(el.keyError, 'That does not look like an Anthropic API key. They start with sk-ant-.')
    el.keyError.hidden = false
    el.key.setAttribute('aria-invalid', 'true')
    el.key.focus()
    return
  }
  setKey(value)
  el.keys.close()
  if (resume && !job) rebuild()
})

/* ── Controls ───────────────────────────────────────────────────────────── */
el.form.addEventListener('submit', (e) => {
  e.preventDefault()
  stopIntro()
  if (job) job.abort.abort()
  else rebuild()
})
el.url.addEventListener('input', () => { clearError(); schedule() })
el.range.addEventListener('input', () => { stopIntro(); year = Number(el.range.value); showCode = false; render() })

const step = (d) => { const list = takesHere(); picked.set(here(), list[list.indexOf(takeOnStage()) + d]?.id); render() }
el.prev.addEventListener('click', () => step(-1))
el.next.addEventListener('click', () => step(1))
el.toggle.addEventListener('click', () => { showCode = !showCode; render(); if (showCode) el.code.scrollTop = 0 })
el.full.addEventListener('click', () => el.page.requestFullscreen?.())
el.copy.addEventListener('click', async () => {
  let said = 'Copied'
  count('copy', { year })
  try { await navigator.clipboard.writeText(takeOnStage().html) } catch { said = 'Blocked' }
  el.copy.style.minWidth = `${el.copy.offsetWidth}px`
  setText(el.copy, said)
  setTimeout(() => setText(el.copy, 'Copy'), 1400)
})
el.download.addEventListener('click', () => {
  const take = takeOnStage()
  count('download', { year })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([take.html], { type: 'text/html' }))
  a.download = `${[take.url.split('/')[0], take.year, styleName(take)].join('-').toLowerCase().replace(/[^a-z\d.]+/g, '-')}.html`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
})
new ResizeObserver(() => { fitNumeral(); schedule() }).observe(el.stage)

/* ── Start ──────────────────────────────────────────────────────────────────
 * On a first visit the dial runs from 1995 up to the resting year, which says
 * what the site does before anything is read. Any input stops it. */
let intro = 0
function stopIntro() { cancelAnimationFrame(intro); intro = 0 }

el.ticks.append(...Object.keys(YEARS).map((y) => {
  const tick = document.createElement('div')
  tick.className = `tick${y % 5 ? '' : ' five'}`
  tick.dataset.y = y
  tick.style.setProperty('--from-end', LAST - y)
  tick.innerHTML = `<span class="long">${y}</span><span class="short">’${y.slice(2)}</span><i class="pulse"></i>`
  return tick
}))
el.url.value = params.get('url') ?? ''
render()
count('view', { referrer: document.referrer })
fetch('api/stars').then((r) => r.json()).then(({ stars }) => {
  if (!stars) return
  setText(el.stars, new Intl.NumberFormat('en', { notation: 'compact' }).format(stars))
  el.stars.setAttribute('aria-label', `${stars} ${stars === 1 ? 'star' : 'stars'}`)
  el.stars.hidden = false
}).catch(() => {})
if (matchMedia('(pointer: fine)').matches) el.url.focus({ preventScroll: true })

const faces = Promise.allSettled([...document.fonts].map((f) => f.load()))
await Promise.race([faces, new Promise((r) => setTimeout(r, 1800))])
fitNumeral()
faces.then(fitNumeral)
if (!params.has('url') && !params.has('year') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const to = year, from = performance.now(), RUN = 1500
  const run = (now) => {
    const t = Math.min(1, (now - from) / RUN), eased = 1 - (1 - t) ** 2.2
    const y = Math.round(FIRST + (to - FIRST) * eased)
    if (y !== year) { year = y; render() }
    if (t < 1) intro = requestAnimationFrame(run)
  }
  intro = requestAnimationFrame(run)
}
