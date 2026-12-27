import assert from 'node:assert/strict'
import { test } from 'node:test'
import { documentOnly } from '../lib/html.ts'
import { brandColors, outline } from '../lib/outline.ts'
import { get, isPrivate, normalizeUrl, parse, UserError } from '../lib/page.ts'
import { YEARS, FIRST, LAST } from '../public/years.js'

test('addresses are completed, and private ones refused', () => {
  assert.equal(normalizeUrl(' stripe.com '), 'https://stripe.com/')
  assert.equal(normalizeUrl('http://a.co/x?y=1#z'), 'http://a.co/x?y=1')
  for (const bad of ['', 'hello', 'localhost:3000', 'file:///etc/passwd', 'javascript:alert(1)', 'http://127.0.0.1', 'http://2130706433', 'http://[::1]/', 'http://169.254.169.254', 'http://u:p@a.co'])
    assert.throws(() => normalizeUrl(bad), UserError, bad)
  assert.ok(isPrivate('::ffff:10.0.0.1') && isPrivate('192.168.1.1') && !isPrivate('1.1.1.1'))
  assert.ok(isPrivate('2002:7f00:1::') && isPrivate('::127.0.0.1') && !isPrivate('2606:4700::1111'))
})

test('stylesheets and redirects cannot point at private addresses either', async () => {
  for (const bad of ['http://127.0.0.1:1/x.css', 'http://[::1]:1/x.css', 'http://169.254.169.254/latest'])
    await assert.rejects(get(bad, AbortSignal.timeout(2000)), UserError, bad)
})

test('nothing a page says can make the prompt large', () => {
  const long = 'lorem ipsum '.repeat(200_000)
  const o = outline(`<title>${long}</title><meta name="description" content="${long}"><meta name="theme-color" content="${long}">
    <meta property="og:image" content="/${'a'.repeat(1e6)}"><link rel="stylesheet" href="/${'b'.repeat(1e6)}"><header><svg viewBox="0 0 90 20"><path d="${'M0 0'.repeat(1e5)}"/></svg></header>
    <h1>${long}</h1><p>${long}x</p><img src="/${'c'.repeat(1e6)}">`, 'https://x.co/')
  assert.ok(JSON.stringify([o.title, o.description, o.theme, o.social, o.logo, o.body, o.sheets]).length < 20_000)
})

test('outline keeps headings, links in sentences, buttons and images', () => {
  const o = outline(`<title>T</title><nav><a href="/p">Pricing</a></nav><h1>Big <em>claim</em></h1>
    <p>Read <a href="/docs">the docs</a>, it is short and helpful.</p><button>Go</button>
    <img src="data:image/gif;base64,xx" data-src="/a.png" alt="Shot" width="800" height="400"><script>no()</script>`, 'https://x.co/')
  assert.match(o.body, /\[link "Pricing" https:\/\/x\.co\/p\]/)
  assert.match(o.body, /# Big claim/)
  assert.match(o.body, /Read \[the docs\]\(https:\/\/x\.co\/docs\), it is short/)
  assert.match(o.body, /\[button "Go"\]/)
  assert.match(o.body, /\[image "Shot" 800x400 https:\/\/x\.co\/a\.png\]/)
  assert.doesNotMatch(o.body, /no\(\)/)
})

test('a page built to choke the parser is given up on, and the server stays responsive', async () => {
  let ticks = 0
  const clock = setInterval(() => ticks++, 20)
  await parse('<div>'.repeat(300_000) + 'x', 'https://x.co/', 1500).then(() => {}, (e) => assert.ok(e instanceof UserError))
  clearInterval(clock)
  assert.ok(ticks > 10)
  assert.equal((await parse('<title>Fine</title><p>hello there</p>', 'https://x.co/')).title, 'Fine')
  const many = await Promise.all(Array.from({ length: 20 }, (_, i) => parse(`<title>${i}</title>`, 'https://x.co/')))
  assert.deepEqual(many.map((o) => o.title), many.map((_, i) => String(i)))
})

test('brand colours skip greys', () => assert.deepEqual(brandColors('#fff #333 #f00 #f00 #0a7cff'), ['#ff0000', '#0a7cff']))

test('only the document gets through, however it is chunked', () => {
  const src = 'Sure!\n```html\n<!DOCTYPE html><html><body>hi</body></html>\n```'
  for (const n of [1, 3, 7, 200]) {
    const pass = documentOnly()
    let out = ''
    for (let i = 0; i < src.length; i += n) out += pass(src.slice(i, i + n))
    assert.equal(out, '<!DOCTYPE html><html><body>hi</body></html>')
  }
})

test('every year has a note and four distinct styles', () => {
  for (let y = FIRST; y <= LAST; y++) {
    assert.ok(YEARS[y].note)
    assert.equal(new Set(YEARS[y].styles.map(([n]: string[]) => n)).size, 4)
  }
})
