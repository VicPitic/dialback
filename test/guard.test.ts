import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { Budget, cost, worstCase } from '../lib/budget.ts'
import { head, WITHOUT_QUERY } from '../lib/head.ts'
import { Limiter, visitor } from '../lib/limit.ts'
import { UserError } from '../lib/page.ts'
import { Quota } from '../lib/quota.ts'
import { Stats, statsPage } from '../lib/stats.ts'

const dir = () => mkdtempSync(join(tmpdir(), 'dialback-test-'))
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`)

test('cost follows the price list, and unlisted models are refused', () => {
  near(cost('claude-sonnet-5-6', { input_tokens: 1e6, output_tokens: 1e6 }), 12)
  near(cost('claude-sonnet-5-6', { input_tokens: 0, cache_read_input_tokens: 1e6, cache_creation_input_tokens: 1e6, output_tokens: 0 }), 2.6)
  assert.throws(() => cost('claude-unknown', { input_tokens: 1, output_tokens: 1 }))
  assert.ok(worstCase('claude-sonnet-5-6', '年'.repeat(1000), 1000) > cost('claude-sonnet-5-6', { input_tokens: 3000, output_tokens: 1000 }))
})

test('the budget never goes over, even with calls in flight', () => {
  const b = new Budget(1, dir())
  const settle = [b.reserve(0.4), b.reserve(0.4)]
  assert.throws(() => b.reserve(0.4), (e: any) => e instanceof UserError && e.code === 'budget')
  settle[0](0.1); settle[0](0) // settling twice changes nothing
  near(b.spent, 0.5)
  settle[1](Infinity) // unknown cost keeps the worst case
  near(b.spent, 0.5)
  b.reserve(0.5)
  assert.throws(() => b.reserve(0.01))
})

test('the ledger survives a restart, counts unfinished calls, and is never reset by damage', () => {
  const d = dir()
  new Budget(10, d).reserve(3)
  near(new Budget(10, d).spent, 3)
  assert.equal(JSON.parse(readFileSync(join(d, 'spend.json'), 'utf8')).spent, 3)
  writeFileSync(join(d, 'spend.json'), '{"spent":')
  assert.throws(() => new Budget(10, d))
  assert.throws(() => new Budget(NaN, dir()))
})

test('visitors get their number of uses per window, and can be given one back', () => {
  const l = new Limiter(2, 1000)
  l.use('a', 0)
  const undo = l.use('a', 10)
  assert.ok(l.full('a', 20) && !l.full('b', 20))
  undo()
  assert.ok(!l.full('a', 20))
  l.use('a', 30)
  assert.ok(l.full('a', 500) && !l.full('a', 1005))
  assert.ok(!new Limiter(0).full('a'))
})

test('free rebuilds are counted in total, survive a restart, and store no address', () => {
  const d = dir(), q = new Quota(2, d)
  q.use('1.2.3.4')
  const undo = q.use('1.2.3.4')
  assert.ok(q.empty('1.2.3.4') && !q.empty('5.6.7.8'))
  undo(); undo()
  assert.ok(!q.empty('1.2.3.4'))
  q.use('1.2.3.4')
  assert.ok(new Quota(2, d).empty('1.2.3.4'))
  assert.ok(!readFileSync(join(d, 'quota.db')).includes('1.2.3.4'))
  const open = new Quota(0)
  open.use('a')
  assert.ok(!open.empty('a'))
})

test('an IPv6 network counts as one visitor', () => {
  assert.equal(visitor('1.2.3.4'), '1.2.3.4')
  assert.equal(visitor('::ffff:1.2.3.4'), '1.2.3.4')
  assert.equal(visitor('2001:db8:1:2:aaaa::1'), visitor('2001:0db8:1:2:bbbb:cccc:dddd:eeee'))
  assert.notEqual(visitor('2001:db8:1:2::1'), visitor('2001:db8:1:3::1'))
})

test('deployment tags are added only when configured, and escaped', () => {
  assert.equal(head({}), '')
  assert.doesNotMatch(head({ LITEANALYTICS_HOST: '"><script>' }), /"><script>/)
  assert.match(head({ SITE_URL: 'https://a.co/' }), /content="https:\/\/a\.co\/og\.png"/)
})

test('analytics never hear which address a visitor entered', () => {
  const sent: string[] = []
  const navigator = { sendBeacon: (_to: string, body: string) => sent.push(body) }
  runInNewContext(WITHOUT_QUERY, { navigator })
  navigator.sendBeacon('https://liteanalytics.com/queue?v=1', JSON.stringify({ loc: 'https://a.co/?url=secret.com&year=2007', e: 'pagehide' }))
  navigator.sendBeacon('api/event', 'mine')
  assert.deepEqual(sent, ['{"loc":"https://a.co/","e":"pagehide"}', 'mine'])
})

test('stats count visitors once a day and render safely', () => {
  const s = new Stats(dir())
  for (const who of ['a', 'a', 'b']) s.record(who, { name: 'view', referrer: '<b>x</b>' })
  s.record('a', { name: 'done', year: 1996, style: 'Starfield', seconds: 30 })
  s.record('a', { name: 'download', year: 1996 })
  const r = s.report()
  assert.deepEqual([r.count.view, r.days.at(-1)!.visitors, r.days.length], [3, 2, 30])
  assert.deepEqual(r.years.find((y) => y.year === 1996), { year: 1996, n: 1 })
  assert.equal(r.styles[0].label, '1996 Starfield')
  const html = statsPage(r, { spent: 1.5, limit: 100 })
  assert.ok(html.includes('$1.50') && !html.includes('<b>x</b>'))
})
